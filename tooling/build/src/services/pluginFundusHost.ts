import type { ModuleFederationOptions } from "@module-federation/rsbuild-plugin";
import type { RsbuildConfig, RsbuildPlugin } from "@rsbuild/core";

import { checkFederationBeforeBuild } from "./checkFederationBeforeBuild.ts";

/**
 * The Rsbuild plugin of the host: merges the fixed configuration last and
 * checks the federation before the build.
 *
 * @param fixed - The configuration the host fixes, merged after every other plugin.
 * @param federation - The Module Federation options the host runs with, which the build must not change.
 * @returns The Rsbuild plugin named `fundus:host`.
 */
export function pluginFundusHost(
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
      checkFederationBeforeBuild(api, federation);
    },
  };
}
