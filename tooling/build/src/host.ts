import { type ModuleFederationOptions, pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import type { ProxyOptions, RsbuildConfig, RsbuildPlugin } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";

import { checkFederationOptionsBeforeBuild } from "./federation.ts";
import { HOST_NAME, assertProductSlug } from "./names.ts";
import { type SharedSingletonPackage, hostShared } from "./shared.ts";

export interface HostPresetOptions {
  /** Port of the dev server. Default 3000. */
  port?: number;
  /**
   * Dev servers of remotes by product slug (`{ "mcp-gateway": "http://localhost:3001" }`).
   * The dev server proxies `/_modules/<slug>/` to them, as the platform does
   * in production.
   */
  devRemotes?: Record<string, string>;
  /**
   * Singletons the host may build without, while their package does not
   * exist yet (`@funduslabs/module-sdk`). Every other one must be installed.
   */
  optionalSingletons?: readonly SharedSingletonPackage[];
}

/**
 * Rsbuild configuration of the host `module-platform` (ADR G-0016 §5). It
 * provides the shared singletons in the versions it is built with and
 * registers no remotes at build time: it registers the remotes a user may use
 * at runtime with `registerRemotes` of `@module-federation/enhanced/runtime`.
 */
export function defineHostConfig(options: HostPresetOptions = {}, config: RsbuildConfig = {}): RsbuildConfig {
  const { port = 3000, devRemotes = {}, optionalSingletons = [] } = options;
  const root = config.root ?? process.cwd();
  const proxy: ProxyOptions[] = Object.entries(devRemotes).map(([slug, target]) => {
    assertProductSlug(slug);
    return devRemoteProxy(slug, new URL(target).origin);
  });
  const fixed: RsbuildConfig = {
    output: { target: "web", assetPrefix: "/" },
    server: { port, strictPort: true, cors: false, proxy },
  };
  const federation = {
    name: HOST_NAME,
    remotes: {},
    shared: hostShared(root, optionalSingletons),
    // Nothing reads a manifest of the host; remotes are registered at runtime.
    manifest: false,
    dts: false,
    // The entry can import the shared singletons directly; the runtime
    // initialises the share scope before the entry runs.
    experiments: { asyncStartup: true },
  } satisfies ModuleFederationOptions;

  return {
    ...config,
    root,
    server: { ...config.server, ...fixed.server },
    plugins: [
      pluginReact(),
      ...(config.plugins ?? []),
      pluginModuleFederation(structuredClone(federation)),
      pluginFundusHost(fixed, federation),
    ],
  };
}

/** Segments and encodings the platform refuses in a path (ADR G-0016 §6.1). */
const NON_NORMALIZED_PATH = /(^|\/)\.{1,2}(\/|$)|\/\/|\\|%2f|%5c|%2e/i;

/**
 * Forwards module assets to a remote's dev server like the platform does:
 * `GET` and `HEAD` of normalized paths only, without cookies or
 * authorisation headers, and without letting the remote set cookies.
 */
function devRemoteProxy(slug: string, target: string): ProxyOptions {
  const prefix = `/_modules/${slug}/`;
  return {
    pathFilter: (path) => path.startsWith(prefix),
    target,
    changeOrigin: true,
    followRedirects: false,
    bypass: (request) => {
      const path = (request.url ?? "").split("?")[0] ?? "";
      const allowed =
        (request.method === "GET" || request.method === "HEAD") && !NON_NORMALIZED_PATH.test(path);
      return allowed ? null : false;
    },
    on: {
      proxyReq: (proxyRequest) => {
        proxyRequest.removeHeader("cookie");
        proxyRequest.removeHeader("authorization");
      },
      proxyRes: (proxyResponse) => {
        delete proxyResponse.headers["set-cookie"];
      },
    },
  };
}

function pluginFundusHost(
  fixed: RsbuildConfig,
  federation: ModuleFederationOptions & { name: string },
): RsbuildPlugin {
  return {
    name: "fundus:host",
    setup(api) {
      api.modifyRsbuildConfig({
        order: "post",
        handler: (config, { mergeRsbuildConfig }) => mergeRsbuildConfig(config, fixed),
      });
      checkFederationOptionsBeforeBuild(api, federation);
    },
  };
}
