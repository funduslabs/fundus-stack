import type { ModuleFederationOptions } from "@module-federation/rsbuild-plugin";
import type { RsbuildConfig, RsbuildPlugin } from "@rsbuild/core";

import type { IDevRemote } from "../interfaces/IDevRemote.ts";
import { devRemoteGuard } from "./devRemoteGuard.ts";
import { devRemoteProxy } from "./devRemoteProxy.ts";
import { checkFederationBeforeBuild } from "./checkFederationBeforeBuild.ts";
import { proxyList } from "./proxyList.ts";

/**
 * The Rsbuild plugin of the host: merges the fixed configuration last, adds the
 * proxy and guard of the dev remotes, and checks the federation before the build.
 */
export function pluginFundusHost(
  fixed: RsbuildConfig,
  federation: ModuleFederationOptions & { name: string },
  remotes: readonly IDevRemote[],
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
