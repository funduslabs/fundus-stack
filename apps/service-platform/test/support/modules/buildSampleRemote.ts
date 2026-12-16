import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SHARED_SINGLETONS } from "@fundusstack/module-sdk/build";
import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { createRsbuild } from "@rsbuild/core";

/** The sources of the sample remote. */
const SAMPLE_REMOTE_ROOT = fileURLToPath(new URL("../../fixtures/sample-remote/", import.meta.url));

/** Every singleton of the module contract, only from the host. */
const SHARED = Object.fromEntries(
  Object.values(SHARED_SINGLETONS)
    .flat()
    .map((request) => [request, { import: false, singleton: true, requiredVersion: false }] as const),
);

/**
 * Builds the sample module `notes` (`fundus_notes`) into the run directory,
 * where the stub product serves it below `/modules/notes/`, the address of
 * `notes` in the configuration of the installation. It exposes only
 * `./module`, its module configuration, with the range of platform versions
 * the build preset of `@fundusstack/module-sdk/build` would set; its files
 * are named relative to the entry, so the host loads it from the module
 * files of the tenant's origin (`/_modules/notes/`).
 */
export async function buildSampleRemote(runDirectory: string): Promise<string> {
  const distPath = join(runDirectory, "sample-remote");
  const rsbuild = await createRsbuild({
    cwd: SAMPLE_REMOTE_ROOT,
    rsbuildConfig: {
      root: SAMPLE_REMOTE_ROOT,
      mode: "production",
      logLevel: "warn",
      source: {
        entry: { index: { import: [], html: false } },
        define: { FUNDUS_PLATFORM_RANGE: JSON.stringify(await platformRange()) },
      },
      output: { target: "web", assetPrefix: "auto", distPath: { root: distPath }, cleanDistPath: true },
      plugins: [
        pluginModuleFederation({
          name: "fundus_notes",
          exposes: { "./module": "./src/module.ts" },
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

/** `^<major>.<minor>` of the installed module SDK, as the build preset writes it into `platform`. */
async function platformRange(): Promise<string> {
  const entry = createRequire(import.meta.url).resolve("@fundusstack/module-sdk");
  const packageJson = JSON.parse(await readFile(join(dirname(entry), "../package.json"), "utf8")) as {
    version: string;
  };
  const [major, minor] = packageJson.version.split(".");
  return `^${major}.${minor}`;
}
