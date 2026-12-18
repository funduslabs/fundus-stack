import {
  type ExposedAPIType,
  type ModuleFederationOptions,
  PLUGIN_NAME,
  RSBUILD_PLUGIN_MODULE_FEDERATION_NAME,
} from "@module-federation/rsbuild-plugin";
import type { RsbuildPluginAPI } from "@rsbuild/core";

import { federationOptionViolations } from "./federationOptionViolations.ts";

/** Plugins of Rspack or Module Federation that add containers or sharing. */
const FEDERATION_PLUGIN = /ModuleFederation|Container|Shar(e|ed)/;

/**
 * Fails before the compiler is created unless the final Rspack config holds
 * exactly one federation plugin, the one the preset configured, with the
 * options the preset fixed: no plugin may replace it, add another container
 * or sharing plugin, or change its options (`registerOptionsTransformer`).
 */
export function checkFederationBeforeBuild(
  api: RsbuildPluginAPI,
  expected: ModuleFederationOptions & { name: string },
): void {
  api.onBeforeCreateCompiler(({ bundlerConfigs }) => {
    const federation = api.useExposed<ExposedAPIType>(RSBUILD_PLUGIN_MODULE_FEDERATION_NAME);
    const ours = federation?.options.browserPlugin;
    const violations: string[] = [];
    for (const bundlerConfig of bundlerConfigs ?? []) {
      const federationPlugins = (bundlerConfig.plugins ?? []).filter((plugin) => {
        if (typeof plugin !== "object" || plugin === null) return false;
        const { name } = plugin as { name?: unknown };
        return FEDERATION_PLUGIN.test(`${String(name)} ${plugin.constructor.name}`);
      });
      if (
        federationPlugins.length !== 1 ||
        federationPlugins[0] !== ours ||
        (ours as { name?: unknown } | undefined)?.name !== PLUGIN_NAME
      ) {
        violations.push(
          `${bundlerConfig.name ?? "build"} must have only the preset's federation plugin, found ${federationPlugins.length}`,
        );
        continue;
      }
      const options = (ours as unknown as { _options?: Record<string, unknown> })._options ?? {};
      violations.push(...federationOptionViolations(options, { ...expected }));
    }
    if (violations.length > 0) {
      throw new Error(
        `Module Federation of ${expected.name} breaks the module contract: ${violations.join("; ")}.`,
      );
    }
  });
}
