import type { RsbuildPlugin } from "@rsbuild/core";
import type { IBuildRecord } from "../interfaces/IBuildRecord.ts";
import type { IPluginFundusModuleArgs } from "../interfaces/IPluginFundusModuleArgs.ts";
import { applyFixedConfig } from "./applyFixedConfig.ts";
import { checkBuild } from "./checkBuild.ts";
import { checkFederationBeforeBuild } from "./checkFederationBeforeBuild.ts";
import { recordBuild } from "./recordBuild.ts";
import { registerDevHost } from "./registerDevHost.ts";

/**
 * The Rsbuild plugin of the module preset: it keeps what the preset fixes
 * and fails the build when it changed anyway, and starts the development
 * host with the development server.
 * @param args The Module Federation options, the port, the host origins and the development host.
 * @returns The plugin.
 */
export function pluginFundusModule(args: IPluginFundusModuleArgs): RsbuildPlugin {
  const record: IBuildRecord = { resources: new Set(), unhashed: new Set() };
  return {
    name: "fundus:module",
    setup(api) {
      applyFixedConfig(api, args);
      checkFederationBeforeBuild(api, { ...args.federation });
      recordBuild(api, record);
      checkBuild(api, record, args.federation);
      registerDevHost(api, args.devHost);
    },
  };
}
