import type { IIsEnabledContext } from "../interfaces/IIsEnabledContext.ts";
import type { IPluginProblem } from "../interfaces/IPluginProblem.ts";
import type { IRegisteredModule } from "../interfaces/IRegisteredModule.ts";
import type { IRegistryState } from "../interfaces/IRegistryState.ts";
import { evaluateIsEnabled } from "./evaluateIsEnabled.ts";

/**
 * Runs `isEnabled` of every registered module and plugin again for a user. A
 * module whose `isEnabled` now throws becomes defective.
 * @param state The registry.
 * @param context The user.
 * @returns The registry with the new results.
 */
export function reevaluateModules(state: IRegistryState, context: IIsEnabledContext): IRegistryState {
  const modules: IRegisteredModule[] = [];
  const defective: IPluginProblem[] = [...state.defective];
  for (const registered of state.modules) {
    const flags = evaluateIsEnabled(registered.module, context);
    const { slug } = registered.module;
    if (!flags.isOk) {
      defective.push({
        kind: "module_defective",
        modules: [slug],
        reason: `${slug} is defective: ${flags.error}`,
      });
      continue;
    }
    const plugins = registered.plugins.map((plugin, index) => ({
      ...plugin,
      isEnabled: flags.value.plugins[index] === true,
    }));
    modules.push({ ...registered, isEnabled: flags.value.isEnabled, plugins });
  }
  return { ...state, modules, defective };
}
