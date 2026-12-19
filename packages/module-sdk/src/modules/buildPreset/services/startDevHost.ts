import { createRequire } from "node:module";
import { join } from "node:path";
import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import type { ProxyConfig, ProxyOptions, RsbuildConfig, RsbuildPlugins } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { DEV_HOST_MODULE_PATH } from "../constants/DEV_HOST_MODULE_PATH.ts";
import type { IDevHostServer } from "../interfaces/IDevHostServer.ts";
import type { IStartDevHostArgs } from "../interfaces/IStartDevHostArgs.ts";
import { devHostShared } from "./devHostShared.ts";
import { writeDevHostEntry } from "./writeDevHostEntry.ts";

/**
 * Starts the development host of a module: a small host page of its own
 * Rsbuild server that loads the module from its development server through
 * Module Federation, as `app-platform` does, provides the shared singletons
 * the module installed and proxies the module at `/_module/`, so both are on
 * one origin.
 * @param args The module, the origin of its development server, the port and further proxy rules.
 * @returns The running development host.
 */
export async function startDevHost(args: IStartDevHostArgs): Promise<IDevHostServer> {
  const { createRsbuild } = await import("@rsbuild/core");
  const rsbuild = await createRsbuild({ cwd: args.root, rsbuildConfig: devHostConfig(args) });
  const started = await rsbuild.startDevServer();
  return { port: started.port, close: () => started.server.close() };
}

/** The Rsbuild configuration of the development host; writes the entry of its page. */
function devHostConfig({ port = 3000, host, proxy, ...args }: IStartDevHostArgs): RsbuildConfig {
  const { root, slug, moduleOrigin } = args;
  const require = createRequire(import.meta.url);
  return {
    root,
    mode: "development",
    source: { entry: { index: writeDevHostEntry(args) } },
    html: { title: `Development host: ${slug}` },
    // The page imports the runtime of Module Federation, which the module does not install.
    resolve: {
      alias: {
        "@module-federation/enhanced/runtime": require.resolve("@module-federation/enhanced/runtime"),
      },
    },
    output: {
      target: "web",
      distPath: { root: join(root, "node_modules", ".cache", "fundus-module-sdk", "dev-host") },
    },
    dev: { hmr: false, liveReload: false },
    server: {
      port,
      ...(host === undefined ? {} : { host }),
      strictPort: true,
      historyApiFallback: true,
      proxy: [
        {
          pathFilter: (path) => path.startsWith(DEV_HOST_MODULE_PATH),
          target: moduleOrigin,
          pathRewrite: (path) => path.slice(DEV_HOST_MODULE_PATH.length - 1),
        },
        ...proxyList(proxy),
      ],
    },
    plugins: devHostPlugins(root),
  };
}

/** The plugins of the development host: React and the host side of Module Federation. */
function devHostPlugins(root: string): RsbuildPlugins {
  return [
    pluginReact(),
    pluginModuleFederation({
      name: "fundus_dev_host",
      remotes: {},
      shared: devHostShared(root),
      manifest: false,
      dts: false,
      // The entry imports the shared singletons; the runtime initialises them first.
      experiments: { asyncStartup: true },
    }),
  ];
}

/** The proxy rules of `proxy` as a list. */
function proxyList(proxy: ProxyConfig | undefined): ProxyOptions[] {
  if (proxy === undefined) return [];
  if (Array.isArray(proxy)) return proxy;
  return Object.entries(proxy).map(([context, value]) =>
    typeof value === "string" ? { pathFilter: context, target: value } : { pathFilter: context, ...value },
  );
}
