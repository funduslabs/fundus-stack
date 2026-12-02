import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import type { RsbuildConfig, RsbuildPlugin } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";

import { HOST_NAME, assertProductSlug } from "./names.ts";
import { hostShared } from "./shared.ts";

export interface HostPresetOptions {
  /** Port of the dev server. Default 3000. */
  port?: number;
  /**
   * Dev servers of remotes by product slug (`{ "mcp-gateway": "http://localhost:3001" }`).
   * The dev server proxies `/_modules/<slug>/` to them, as the platform does
   * in production.
   */
  devRemotes?: Record<string, string>;
}

/**
 * Rsbuild configuration of the host `module-platform` (ADR G-0016 §5). It
 * provides the shared singletons in the versions it is built with and
 * registers no remotes at build time: it registers the remotes a user may use
 * at runtime with `registerRemotes` of `@module-federation/enhanced/runtime`.
 */
export function defineHostConfig(options: HostPresetOptions = {}, config: RsbuildConfig = {}): RsbuildConfig {
  const { port = 3000, devRemotes = {} } = options;
  const root = config.root ?? process.cwd();
  const proxy: Record<string, { target: string; changeOrigin: true }> = {};
  for (const [slug, target] of Object.entries(devRemotes)) {
    assertProductSlug(slug);
    proxy[`/_modules/${slug}/`] = { target: new URL(target).origin, changeOrigin: true };
  }
  const fixed: RsbuildConfig = {
    output: { target: "web", assetPrefix: "/" },
    server: { port, strictPort: true, cors: false, proxy },
  };

  return {
    ...config,
    root,
    server: { ...config.server, ...fixed.server },
    plugins: [
      pluginReact(),
      ...(config.plugins ?? []),
      pluginModuleFederation({
        name: HOST_NAME,
        remotes: {},
        shared: hostShared(root),
        // Nothing reads a manifest of the host; remotes are registered at runtime.
        manifest: false,
        dts: false,
        // The entry can import the shared singletons directly; the runtime
        // initialises the share scope before the entry runs.
        experiments: { asyncStartup: true },
      }),
      pluginFundusHost(fixed),
    ],
  };
}

function pluginFundusHost(fixed: RsbuildConfig): RsbuildPlugin {
  return {
    name: "fundus:host",
    setup(api) {
      api.modifyRsbuildConfig({
        order: "post",
        handler: (config, { mergeRsbuildConfig }) => mergeRsbuildConfig(config, fixed),
      });
    },
  };
}
