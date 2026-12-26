import type { BuildInfo } from "@/config/build-info.config";
import { formatBuildTime, isSha, SHORT_SHA_LENGTH } from "./build-info.utils";

/** Application name, version, build time and commit of the running build. */
export function AboutInfo({ info }: { info: BuildInfo }) {
  return (
    <dl className="about">
      <dt>Application</dt>
      <dd>{info.title}</dd>
      <dt>Version</dt>
      <dd>{info.version}</dd>
      <dt>Built</dt>
      <dd>
        <time dateTime={info.builtAt}>{formatBuildTime(info.builtAt)}</time>
      </dd>
      <dt>Commit</dt>
      <dd>
        {isSha(info.commit) ? (
          <a
            href={`${info.repository}/commit/${info.commit}`}
            target="_blank"
            rel="noopener noreferrer"
            title={info.commit}
          >
            {info.commit.slice(0, SHORT_SHA_LENGTH)}
          </a>
        ) : (
          info.commit
        )}
      </dd>
    </dl>
  );
}
