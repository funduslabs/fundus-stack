import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import type { RsbuildConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { MODULE_ENTRY_FILE } from "../constants/MODULE_ENTRY_FILE.ts";
import { MODULE_EXPOSE } from "../constants/MODULE_EXPOSE.ts";
import type { IDefineModuleConfigArgs } from "../interfaces/IDefineModuleConfigArgs.ts";
import type { IModuleFederation } from "../interfaces/IModuleFederation.ts";
import { moduleShared } from "./moduleShared.ts";
import { platformRangeOf } from "./platformRangeOf.ts";
import { pluginFundusModule } from "./pluginFundusModule.ts";
import { remoteNameOf } from "./remoteNameOf.ts";
import { writeModuleEntry } from "./writeModuleEntry.ts";

/**
 * The Rsbuild configuration of a module. It fixes what every module has in
 * common: the remote name from the slug, the single exposed file `./module`,
 * the entry `mf-manifest.json`, the shared singletons without a copy, the
 * field `platform` of the module configuration, a content hash in every file
 * name except the entry, file addresses relative to the entry, and CORS
 * headers on the development server for `hostOrigins`. The build fails when
 * any of it was changed anyway. Everything else of the build is up to the
 * module, through `config`.
 *
 * ```ts
 * export default defineModuleConfig({ slug: "mcp-gateway", module: "./src/module.ts" });
 * ```
 * @param args The slug, the file of the module configuration, the port and the host origins.
 * @param config Further Rsbuild configuration of the module.
 * @returns The Rsbuild configuration.
 */
export function defineModuleConfig(args: IDefineModuleConfigArgs, config: RsbuildConfig = {}): RsbuildConfig {
  const { slug, module, port = 3001, hostOrigins = [], devHost = {} } = args;
  for (const origin of hostOrigins) {
    if (URL.parse(origin)?.origin !== origin) throw new Error(`Invalid host origin "${origin}".`);
  }
  const root = config.root ?? process.cwd();
  const federation: IModuleFederation = {
    name: remoteNameOf(slug),
    filename: "static/js/remoteEntry.[contenthash:10].js",
    exposes: { [MODULE_EXPOSE]: writeModuleEntry({ root, module, platform: platformRangeOf(root) }) },
    shared: moduleShared(root),
    manifest: { fileName: MODULE_ENTRY_FILE },
    dts: false,
  };
  return {
    ...config,
    root,
    plugins: [
      // No HMR, so no React Refresh: its calls would need a runtime that no host page has.
      pluginReact({ fastRefresh: false }),
      ...(config.plugins ?? []),
      pluginModuleFederation(structuredClone(federation)),
      pluginFundusModule({
        federation,
        port,
        hostOrigins,
        devHost: { root, slug, remoteName: federation.name, devHost },
      }),
    ],
  };
}
