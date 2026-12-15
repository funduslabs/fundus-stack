import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { SHARED_SINGLETONS } from "@fundusstack/module-sdk/build";
import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { createRsbuild } from "@rsbuild/core";

/** The sources of the sample remote. */
const SAMPLE_REMOTE_ROOT = fileURLToPath(new URL("../../fixtures/sample-remote/", import.meta.url));

/** The release of `notes` its stub manifest declares; the remote is built for it. */
const SAMPLE_REMOTE_VERSION = "1.4.0";

/** Every singleton of the module contract, only from the host. */
const SHARED = Object.fromEntries(
  Object.values(SHARED_SINGLETONS)
    .flat()
    .map((request) => [request, { import: false, singleton: true, requiredVersion: false }] as const),
);

/**
 * Builds the sample remote of the product `notes` (`fundus_notes`, public
 * path `/_modules/notes/1.4.0/`) into the run directory, where the stub
 * product serves it below `/notes/module/1.4.0/`. Exposes `./routes` and
 * `./RecentNotes`, the fill of `platform.home.widgets` in its manifest: the
 * remote of a product as the host loads it until it loads modules by their
 * module configuration (FUN-210), which the module preset
 * `@fundusstack/module-sdk/build` no longer builds.
 */
export async function buildSampleRemote(runDirectory: string): Promise<string> {
  const distPath = join(runDirectory, "sample-remote");
  const publicPath = `/_modules/notes/${SAMPLE_REMOTE_VERSION}/`;
  const rsbuild = await createRsbuild({
    cwd: SAMPLE_REMOTE_ROOT,
    rsbuildConfig: {
      root: SAMPLE_REMOTE_ROOT,
      mode: "production",
      logLevel: "warn",
      source: { entry: { index: { import: [], html: false } } },
      output: { target: "web", assetPrefix: publicPath, distPath: { root: distPath }, cleanDistPath: true },
      plugins: [
        pluginModuleFederation({
          name: "fundus_notes",
          exposes: { "./routes": "./src/routes.ts", "./RecentNotes": "./src/RecentNotes.ts" },
          shared: SHARED,
          manifest: { fileName: "mf-manifest.json" },
          dts: false,
        }),
      ],
    },
  });
  await rsbuild.build();
  return distPath;
}
