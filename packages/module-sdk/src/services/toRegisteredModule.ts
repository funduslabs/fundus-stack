import type { IRegisteredModule } from "../interfaces/IRegisteredModule.ts";
import type { IResolvedPlugin } from "../interfaces/IResolvedPlugin.ts";
import type { IToRegisteredModuleArgs } from "../interfaces/IToRegisteredModuleArgs.ts";
import { hasRecordingMarks } from "../modules/recording/services/hasRecordingMarks.ts";
import { createPluginComponent } from "./createPluginComponent.tsx";

/**
 * The registry entry of a checked module: each plugin with what `usePlugin`
 * returns for it, its `Component` created once so it keeps its state.
 * @param args The checked module, its registration and the fallbacks.
 * @returns The entry.
 */
export function toRegisteredModule({
  checked,
  registration,
  fallbacks,
}: IToRegisteredModuleArgs): IRegisteredModule {
  const { module, metas, flags } = checked;
  const { slug, name, position, platform } = registration;
  const isMarked = hasRecordingMarks(module);
  const plugins = (module.plugins ?? []).map((plugin, index) => {
    const { kind } = plugin.extensionPoint;
    const load = plugin.load ?? (() => Promise.resolve(undefined));
    const resolved: IResolvedPlugin = Object.freeze({
      key: `${slug}:${index}`,
      module: Object.freeze({ slug, name }),
      meta: metas[index],
      ...(kind === "component"
        ? { Component: createPluginComponent({ load, platform, hasRecordingMarks: isMarked, fallbacks }) }
        : {}),
      ...(kind === "value" ? { load: () => load() } : {}),
    });
    return { plugin, isEnabled: flags.plugins[index] === true, resolved };
  });
  return { module, position, isEnabled: flags.isEnabled, plugins };
}
