import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineRemoteConfig } from "@funduslabs/build";
import { createRsbuild } from "@rsbuild/core";

/** The sources of the sample remote. */
const SAMPLE_REMOTE_ROOT = fileURLToPath(new URL("../../fixtures/sample-remote/", import.meta.url));

/** The release of `notes` its stub manifest declares; the remote is built for it. */
const SAMPLE_REMOTE_VERSION = "1.4.0";

/**
 * Builds the sample remote of the product `notes` with the remote preset
 * of `@funduslabs/build` (`fundus_notes`, public path
 * `/_modules/notes/1.4.0/`) into the run directory, where the stub product
 * serves it below `/notes/module/1.4.0/`. Exposes `./routes` and
 * `./RecentNotes`, the fill of `platform.home.widgets` in its manifest.
 */
export async function buildSampleRemote(runDirectory: string): Promise<string> {
  const distPath = join(runDirectory, "sample-remote");
  const rsbuild = await createRsbuild({
    cwd: SAMPLE_REMOTE_ROOT,
    rsbuildConfig: defineRemoteConfig(
      {
        slug: "notes",
        version: SAMPLE_REMOTE_VERSION,
        exposes: { "./RecentNotes": "./src/RecentNotes.ts" },
      },
      {
        root: SAMPLE_REMOTE_ROOT,
        mode: "production",
        logLevel: "warn",
        output: { distPath: { root: distPath }, cleanDistPath: true },
      },
    ),
  });
  await rsbuild.build();
  return distPath;
}
