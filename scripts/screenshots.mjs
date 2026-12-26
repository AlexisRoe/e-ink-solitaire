// Takes the README screenshots from a running `npm run preview` with headless Chrome.
// No dependencies: talks to Chrome over the DevTools protocol (Node's built-in WebSocket).
// Usage: node scripts/screenshots.mjs [baseUrl] [outDir] [scenesFile]
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const BASE = process.argv[2] ?? "http://localhost:4173/";
const OUT = resolve(process.argv[3] ?? "screenshots");
const SCENES = resolve(process.argv[4] ?? "scripts/screenshot-scenes.json");
const CHROME =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9333;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${mkdtempSync(join(tmpdir(), "solitaire-shots-"))}`,
    "--no-first-run",
    "--hide-scrollbars",
    "about:blank",
  ],
  { stdio: "ignore" },
);

async function targetWs() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error("Chrome did not start");
}

const ws = new WebSocket(await targetWs());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pending = new Map();
const logs = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  } else if (msg.method === "Runtime.consoleAPICalled" || msg.method === "Log.entryAdded") {
    logs.push(JSON.stringify(msg.params).slice(0, 300));
  }
});
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const n = ++id;
    pending.set(n, (m) =>
      m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result),
    );
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`${expression}: ${r.exceptionDetails.text}`);
  return r.result.value;
};

/** Runs `fn` in the page. Values are passed as arguments, never put into the code. */
const call = async (fn, ...args) => {
  const { result } = await send("Runtime.evaluate", { expression: "globalThis" });
  const r = await send("Runtime.callFunctionOn", {
    functionDeclaration: fn.toString(),
    objectId: result.objectId,
    arguments: args.map((value) => ({ value })),
    awaitPromise: true,
    returnByValue: true,
  });
  if (r.exceptionDetails) {
    throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  }
};
const seedStorage = (storage) => {
  localStorage.clear();
  for (const [key, value] of Object.entries(storage)) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};
const clickOn = (label, selector) => {
  const element = [...document.querySelectorAll(selector)].find(
    (e) => e.textContent.trim() === label || e.getAttribute("aria-label") === label,
  );
  if (!element) throw new Error(`not found: ${label}`);
  element.click();
};

await send("Page.enable");
await send("Runtime.enable");
await send("Log.enable");

const scenes = JSON.parse(readFileSync(SCENES, "utf8"));
for (const scene of scenes) {
  await send("Emulation.setDeviceMetricsOverride", {
    width: scene.width,
    height: scene.height,
    deviceScaleFactor: scene.scale ?? 1,
    mobile: false,
  });
  // Seed the storage on a page without the app: the app saves its game when it is left.
  await send("Page.navigate", { url: new URL("favicon.ico", BASE).href });
  await sleep(150);
  await call(seedStorage, scene.storage ?? {});
  await send("Page.navigate", { url: BASE });
  await sleep(500);
  for (const step of scene.steps ?? []) {
    if (step.click) await call(clickOn, step.click, step.within ?? "button");
    if (step.eval) await evaluate(step.eval);
    await sleep(step.wait ?? 120);
  }
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, `${scene.name}.png`), Buffer.from(shot.data, "base64"));
  console.log(`saved ${scene.name}.png`);
}
if (logs.length) console.log(`console:\n${logs.join("\n")}`);
ws.close();
chrome.kill();
