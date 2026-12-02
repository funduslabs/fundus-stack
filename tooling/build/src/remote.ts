import { readFileSync } from "node:fs";
import { join } from "node:path";

import { type ModuleFederationOptions, pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import type { RsbuildConfig, RsbuildPlugin, Rspack } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";

import { checkFederationOptionsBeforeBuild } from "./federation.ts";
import {
  REMOTE_MANIFEST_FILE,
  ROUTES_EXPOSE,
  assertReleaseVersion,
  modulePublicPath,
  remoteName,
} from "./names.ts";
import { createPackageNameLookup } from "./packages.ts";
import { remoteShared } from "./shared.ts";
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
  const publicPath = modulePublicPath(slug, version);
  const federation = {
    name: remoteName(slug),
    exposes: { [ROUTES_EXPOSE]: routes, ...exposes },
    shared: remoteShared(root),
    manifest: { fileName: REMOTE_MANIFEST_FILE },
    dts: false,
  } satisfies ModuleFederationOptions;

  const fixed: RsbuildConfig = {
    output: { target: "web", assetPrefix: publicPath },
    // The platform proxies `/_modules/<slug>/<version>/` to the remote in
    // development as in production, so the browser stays on one origin. That
    // proxy carries no WebSocket, so the remote has no HMR or live reload.
    dev: { assetPrefix: publicPath, hmr: false, liveReload: false },
    server: { base: publicPath.slice(0, -1), port, strictPort: true, cors: false },
  };

  return {
    ...config,
    root,
    server: { ...config.server, ...fixed.server },
    plugins: [
      pluginReact(),
      ...(config.plugins ?? []),
      pluginModuleFederation(structuredClone(federation)),
      pluginFundusRemote(fixed, federation, publicPath),
    ],
  };
}

interface FixedFederation {
  name: string;
  exposes: Record<string, string>;
  shared: Record<string, { requiredVersion: string }>;
}

function pluginFundusRemote(
  fixed: RsbuildConfig,
  federation: ModuleFederationOptions & FixedFederation,
  publicPath: string,
): RsbuildPlugin {
  const resources = new Set<string>();

  return {
    name: "fundus:remote",
    setup(api) {
      api.modifyRsbuildConfig({
        order: "post",
        handler: (config, { mergeRsbuildConfig }) => {
          const merged = mergeRsbuildConfig(config, fixed);
          // Only the remote entry: no page or entry of its own.
          merged.source = { ...merged.source, entry: { index: { import: [], html: false } } };
          // The Module Federation plugin allows every origin on a remote's dev
          // server and points the HMR client at it; the platform's proxy makes
          // both unnecessary.
          if (merged.server?.headers) delete merged.server.headers["Access-Control-Allow-Origin"];
          if (merged.dev?.client) delete merged.dev.client.port;
          return merged;
        },
      });

      checkFederationOptionsBeforeBuild(api, federation);

      // Every module that enters the build, before concatenation merges them.
      api.modifyRspackConfig((rspackConfig) => {
        rspackConfig.plugins ??= [];
        const collectResources: Rspack.RspackPluginInstance = {
          apply(compiler) {
            compiler.hooks.thisCompilation.tap("fundus:remote", (compilation) => {
              compilation.hooks.finishModules.tap("fundus:remote", (modules) => {
                for (const module of modules) {
                  const resource = (module as { resource?: unknown }).resource;
                  if (typeof resource === "string") resources.add(resource.split("?")[0] ?? resource);
                }
              });
            });
          },
        };
        rspackConfig.plugins.push(collectResources);
      });

      api.onAfterBuild(() => {
        const bundled = bundledSingletons(resources, createPackageNameLookup());
        resources.clear();
        if (bundled.length > 0) {
          throw new Error(
            `The remote ${federation.name} bundles shared singletons it must take from the host: ${bundled.join(", ")}.`,
          );
        }
        const manifest: unknown = JSON.parse(
          readFileSync(join(api.context.distPath, REMOTE_MANIFEST_FILE), "utf8"),
        );
        const violations = remoteManifestViolations(manifest, {
          name: federation.name,
          publicPath,
          exposes: Object.keys(federation.exposes),
          shared: federation.shared,
        });
        if (violations.length > 0) {
          throw new Error(
            `${REMOTE_MANIFEST_FILE} of ${federation.name} breaks the module contract: ${violations.join("; ")}.`,
          );
        }
      });
    },
  };
}
