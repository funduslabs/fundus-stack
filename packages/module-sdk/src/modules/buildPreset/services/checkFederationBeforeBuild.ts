import {
  type ExposedAPIType,
  PLUGIN_NAME,
  RSBUILD_PLUGIN_MODULE_FEDERATION_NAME,
} from "@module-federation/rsbuild-plugin";
import type { RsbuildPluginAPI } from "@rsbuild/core";
import { federationOptionViolations } from "./federationOptionViolations.ts";

/** Plugins of Rspack or Module Federation that add containers or sharing. */
const FEDERATION_PLUGIN = /ModuleFederation|Container|Shar(?:e|ed)/u;

/**
 * Fails before the compiler is created unless the final Rspack config holds
 * exactly one federation plugin, the one the preset configured, with the
 * options the preset fixed: no plugin may replace it, add another container
 * or sharing plugin, or change its options, for example to expose a second
 * file.
 * @param api The API of the preset's Rsbuild plugin.
 * @param expected The options the preset fixed, with the remote name.
 */
export function checkFederationBeforeBuild(
  api: RsbuildPluginAPI,
  expected: Readonly<Record<string, unknown>> & { readonly name: string },
): void {
  api.onBeforeCreateCompiler(({ bundlerConfigs }) => {
    const ours: unknown = api.useExposed<ExposedAPIType>(RSBUILD_PLUGIN_MODULE_FEDERATION_NAME)?.options
      .browserPlugin;
    const violations = (bundlerConfigs ?? []).flatMap((bundlerConfig) => {
      const plugins = (bundlerConfig.plugins ?? []).filter(isFederationPlugin);
      if (plugins.length !== 1 || plugins[0] !== ours || fieldOf(ours, "name") !== PLUGIN_NAME) {
        return [
          `${bundlerConfig.name ?? "build"} must have only the preset's federation plugin, found ${plugins.length}`,
        ];
      }
      const options = fieldOf(ours, "_options");
      return federationOptionViolations(isRecord(options) ? options : {}, expected);
    });
    if (violations.length > 0) {
      throw new Error(
        `Module Federation of ${expected.name} breaks the module contract: ${violations.join("; ")}.`,
      );
    }
  });
}

/** Whether a plugin of the Rspack config adds containers or sharing. */
function isFederationPlugin(plugin: unknown): boolean {
  if (typeof plugin !== "object" || plugin === null) return false;
  return FEDERATION_PLUGIN.test(`${String(fieldOf(plugin, "name"))} ${plugin.constructor.name}`);
}

/** The property `key` of `value`, `undefined` for anything but an object. */
function fieldOf(value: unknown, key: string): unknown {
  return typeof value === "object" && value !== null ? Reflect.get(value, key) : undefined;
}

/** Whether `value` is a plain record. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
