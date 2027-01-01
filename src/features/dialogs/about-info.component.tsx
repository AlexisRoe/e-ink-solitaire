import { Description, Grid, Link } from "e-ink-ui-lib";
import type { BuildInfo } from "@/config/build-info.config";
import { formatBuildTime, isSha, SHORT_SHA_LENGTH } from "./build-info.utils";

/** Application name, version, build time and commit of the running build. */
export function AboutInfo({ info }: { info: BuildInfo }) {
  return (
    <Grid>
      <Description label="Application" value={info.title} />
      <Description label="Version" value={info.version} />
      <Description
        label="Built"
        value={<time dateTime={info.builtAt}>{formatBuildTime(info.builtAt)}</time>}
      />
      <Description
        label="Commit"
        value={
          isSha(info.commit) ? (
            <Link external href={`${info.repository}/commit/${info.commit}`} title={info.commit}>
              {info.commit.slice(0, SHORT_SHA_LENGTH)}
            </Link>
          ) : (
            info.commit
          )
        }
      />
    </Grid>
  );
}
