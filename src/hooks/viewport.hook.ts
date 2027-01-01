import { useDebounce, useEventListener } from "e-ink-ui-lib";
import { useState } from "react";
import { RESIZE_DEBOUNCE_MS } from "@/config/app.config";

/** Counter that changes after every (debounced) window resize, so layouts know to re-measure. */
export function useViewport(): number {
  const [resizes, setResizes] = useState(0);
  useEventListener("resize", () => setResizes((count) => count + 1));

  return useDebounce(resizes, RESIZE_DEBOUNCE_MS);
}
