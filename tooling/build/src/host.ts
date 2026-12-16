import { type ModuleFederationOptions, pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import type { ProxyConfig, ProxyOptions, RsbuildConfig, RsbuildPlugin, ServerConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { err, type IError, type IResult, ok } from "@fundusstack/core";

import { checkFederationBeforeBuild } from "./federation.ts";
import { HOST_NAME, checkModuleSlug } from "./names.ts";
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
   * exist yet (`@fundusstack/module-sdk`). Every other one must be installed.
   */
  optionalSingletons?: readonly SharedSingletonPackage[];
}

/**
 * Rsbuild configuration of the host `app-platform` (ADR G-0016 §5). It
 * provides the shared singletons in the versions it is built with and
 * registers no remotes at build time: it registers the remotes a user may use
 * at runtime with `registerRemotes` of `@module-federation/enhanced/runtime`.
 * A dev remote that is not a module slug or URL, or a singleton that is
 * not installed, is `invalid_config`; the config file throws it.
 */
export function defineHostConfig(
  options: HostPresetOptions = {},
  config: RsbuildConfig = {},
): IResult<RsbuildConfig, IError<"invalid_config">> {
  const { port = 3000, devRemotes = {}, optionalSingletons = [] } = options;
  const root = config.root ?? process.cwd();
  const remotes: DevRemote[] = [];
  for (const [slug, target] of Object.entries(devRemotes)) {
    const checked = checkModuleSlug(slug);
    if (!checked.isOk) return checked;
    const url = URL.parse(target);
    if (url === null)
      return err({ code: "invalid_config", detail: `The dev remote of ${slug} is not a URL.` });
    remotes.push({ prefix: `/_modules/${slug}/`, target: url.origin });
  }
  const shared = hostShared(root, optionalSingletons);
  if (!shared.isOk) return shared;
  const fixed = {
    output: { target: "web", assetPrefix: "/" },
    server: { port, strictPort: true, cors: false },
  } satisfies RsbuildConfig;
  const federation = {
    name: HOST_NAME,
    remotes: {},
    shared: shared.value,
    // Nothing reads a manifest of the host; remotes are registered at runtime.
    manifest: false,
    dts: false,
    // The entry can import the shared singletons directly; the runtime
    // initialises the share scope before the entry runs.
    experiments: { asyncStartup: true },
  } satisfies ModuleFederationOptions;

  return ok({
    ...config,
    root,
    server: { ...config.server, ...fixed.server },
    plugins: [
      pluginReact(),
      ...(config.plugins ?? []),
      pluginModuleFederation(structuredClone(federation)),
      pluginFundusHost(fixed, federation, remotes),
    ],
  });
}

/** Segments and encodings the platform refuses in a path (ADR G-0016 §6.1). */
const NON_NORMALIZED_PATH = /(^|\/)\.{1,2}(\/|$)|\/\/|\\|%2f|%5c|%2e/i;

interface DevRemote {
  prefix: string;
  target: string;
}

/**
 * Checks module asset requests before any built-in middleware (the proxy
 * among them) sees them, like the platform does: only `GET` and `HEAD` of
 * normalized paths, and without cookies or authorisation headers.
 */
type ServerSetup = Extract<NonNullable<ServerConfig["setup"]>, (...args: never[]) => unknown>;

function devRemoteGuard(remotes: DevRemote[]): ServerSetup {
  return ({ server }) => {
    server.middlewares.use((request, response, next) => {
      const path = (request.url ?? "").split("?")[0] ?? "";
      if (!remotes.some(({ prefix }) => path.startsWith(prefix))) {
        next();
        return;
      }
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.writeHead(405, { allow: "GET, HEAD" }).end();
        return;
      }
      if (NON_NORMALIZED_PATH.test(path)) {
        response.writeHead(400).end();
        return;
      }
      delete request.headers.cookie;
      delete request.headers.authorization;
      delete request.headers["proxy-authorization"];
      next();
    });
  };
}

/** Forwards `/_modules/<slug>/` to a remote's dev server, which may not set cookies. */
function devRemoteProxy({ prefix, target }: DevRemote): ProxyOptions {
  return {
    pathFilter: (path) => path.startsWith(prefix),
    target,
    changeOrigin: true,
    followRedirects: false,
    on: {
      proxyRes: (proxyResponse) => {
        delete proxyResponse.headers["set-cookie"];
      },
    },
  };
}

/** The proxy rules of `config` as a list, so the preset's rules can be appended once. */
function proxyList(proxy: ProxyConfig | undefined): ProxyOptions[] {
  if (proxy === undefined) return [];
  if (Array.isArray(proxy)) return proxy;
  return Object.entries(proxy).map(([context, value]) =>
    typeof value === "string" ? { pathFilter: context, target: value } : { pathFilter: context, ...value },
  );
}

function pluginFundusHost(
  fixed: RsbuildConfig,
  federation: ModuleFederationOptions & { name: string },
  remotes: DevRemote[],
): RsbuildPlugin {
  return {
    name: "fundus:host",
    setup(api) {
      api.modifyRsbuildConfig({
        order: "post",
        handler: (config, { mergeRsbuildConfig }) => {
          const merged = mergeRsbuildConfig(config, fixed);
          if (remotes.length > 0) {
            merged.server = {
              ...merged.server,
              proxy: [...proxyList(merged.server?.proxy), ...remotes.map(devRemoteProxy)],
              setup: [devRemoteGuard(remotes), ...[merged.server?.setup ?? []].flat()],
            };
          }
          return merged;
        },
      });
      checkFederationBeforeBuild(api, federation);
    },
  };
}
