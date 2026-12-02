import {
  type ExposedAPIType,
  type ModuleFederationOptions,
  RSBUILD_PLUGIN_MODULE_FEDERATION_NAME,
} from "@module-federation/rsbuild-plugin";
import type { RsbuildPluginAPI } from "@rsbuild/core";

import { federationOptionViolations } from "./verify.ts";

/**
 * Fails before the compiler is created when the options the Module
 * Federation plugin will use differ from what the preset fixed, for example
 * after another plugin called `registerOptionsTransformer`.
 */
export function checkFederationOptionsBeforeBuild(
  api: RsbuildPluginAPI,
  expected: ModuleFederationOptions & { name: string },
): void {
  api.onBeforeCreateCompiler(() => {
    const federation = api.useExposed<ExposedAPIType>(RSBUILD_PLUGIN_MODULE_FEDERATION_NAME);
    const violations = federationOptionViolations({ ...federation?.getOptions() }, { ...expected });
    if (violations.length > 0) {
      throw new Error(
        `Module Federation options of ${expected.name} break the module contract: ${violations.join("; ")}.`,
      );
    }
  });
}
