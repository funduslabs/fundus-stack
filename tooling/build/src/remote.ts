import { readFileSync } from "node:fs";
import { join } from "node:path";

import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import type { RsbuildConfig, RsbuildPlugin } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";

import {
  REMOTE_MANIFEST_FILE,
  ROUTES_EXPOSE,
  assertReleaseVersion,
  modulePublicPath,
  remoteName,
} from "./names.ts";
import { remoteShared } from "./shared.ts";
import { buildModuleResources } from "./stats.ts";
import { bundledSingletons, remoteManifestViolations } from "./verify.ts";

export interface RemotePresetOptions {
  /** The product's slug, the manifest's `id` (`mcp-gateway`). */
  slug: string;
  /** The product release, the manifest's `version`; part of the public path. */
  version: string;
  /** The module of the `./routes` entry. Default `./src/routes.ts`. */
  routes?: string;
  /** Further exposes that the manifest's slot fills name (`./ServerTab`). */
  exposes?: Record<string, string>;
  /** Port of the dev server. Default 3001. */
  port?: number;
}

/**
 * Rsbuild configuration of `module-<slug>`, a Module Federation remote
 * (ADR G-0016 §3 to §5). `config` adds to it; the preset keeps what it fixes:
 * the remote name, the shared singletons, the public path and the
 * `mf-manifest.json` entry, and the build fails when they changed anyway.
 */
export function defineRemoteConfig(options: RemotePresetOptions, config: RsbuildConfig = {}): RsbuildConfig {
  const { slug, version, routes = "./src/routes.ts", exposes = {}, port = 3001 } = options;
  assertReleaseVersion(version);
  if (ROUTES_EXPOSE in exposes) {
    throw new Error(`Set the ${ROUTES_EXPOSE} module with the "routes" option.`);
  }
  const root = config.root ?? process.cwd();
  const name = remoteName(slug);
  const publicPath = modulePublicPath(slug, version);
  const allExposes = { [ROUTES_EXPOSE]: routes, ...exposes };

  const fixed: RsbuildConfig = {
    source: { entry: { index: { import: [], html: false } } },
    output: { target: "web", assetPrefix: publicPath },
    dev: { assetPrefix: publicPath },
    // The platform proxies `/_modules/<slug>/<version>/` to the remote in
    // development as in production, so the browser stays on one origin.
    server: { base: publicPath.slice(0, -1), port, strictPort: true, cors: false },
  };

  return {
    ...config,
    root,
    server: { ...config.server, ...fixed.server },
    plugins: [
      pluginReact(),
      ...(config.plugins ?? []),
      pluginModuleFederation({
        name,
        exposes: allExposes,
        shared: remoteShared(root),
        manifest: { fileName: REMOTE_MANIFEST_FILE },
        dts: false,
      }),
      pluginFundusRemote(fixed, { name, publicPath, exposes: Object.keys(allExposes) }),
    ],
  };
}

interface ExpectedRemote {
  name: string;
  publicPath: string;
  exposes: string[];
}

function pluginFundusRemote(fixed: RsbuildConfig, expected: ExpectedRemote): RsbuildPlugin {
  return {
    name: "fundus:remote",
    setup(api) {
      api.modifyRsbuildConfig({
        order: "post",
        handler: (config, { mergeRsbuildConfig }) => mergeRsbuildConfig(config, fixed),
      });

      api.onAfterBuild(({ stats }) => {
        if (stats === undefined) return;
        const bundled = bundledSingletons(buildModuleResources(stats));
        if (bundled.length > 0) {
          throw new Error(
            `The remote ${expected.name} bundles shared singletons it must take from the host: ${bundled.join(", ")}.`,
          );
        }
        const manifest: unknown = JSON.parse(
          readFileSync(join(api.context.distPath, REMOTE_MANIFEST_FILE), "utf8"),
        );
        const violations = remoteManifestViolations(manifest, expected);
        if (violations.length > 0) {
          throw new Error(
            `${REMOTE_MANIFEST_FILE} of ${expected.name} breaks the module contract: ${violations.join("; ")}.`,
          );
        }
      });
    },
  };
}
