import { type ModuleFederationOptions, pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import type { RsbuildConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";

import { HOST_NAME } from "../constants/HOST_NAME.ts";
import type { IDefineHostConfigArgs } from "../interfaces/IDefineHostConfigArgs.ts";
import { hostShared } from "./hostShared.ts";
import { pluginFundusHost } from "./pluginFundusHost.ts";

/**
 * Rsbuild configuration of the host `app-platform`. It
 * provides the shared singletons in the versions it is built with and
 * registers no remotes at build time: it registers the remotes a user may use
 * at runtime with `registerRemotes` of `@module-federation/enhanced/runtime`.
 * A singleton that is not installed is `invalid_config`; the config file
 * throws it.
 *
 * @param options - The dev server port and the singletons that need not be installed.
 * @param config - The Rsbuild configuration of the host that the preset extends; its `root` defaults to the current directory.
 * @returns The final Rsbuild configuration, or `invalid_config` for a missing singleton.
 */
export function defineHostConfig(
  options: IDefineHostConfigArgs = {},
  config: RsbuildConfig = {},
): IResult<RsbuildConfig, IError<"invalid_config">> {
  const { port = 3000, optionalSingletons = [] } = options;
  const root = config.root ?? process.cwd();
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
      pluginFundusHost(fixed, federation),
    ],
  });
}
