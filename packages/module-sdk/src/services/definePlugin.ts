import { SDK_BRANDS } from "../constants/SDK_BRANDS.ts";
import type { IExtensionPoint } from "../interfaces/IExtensionPoint.ts";
import type { IPlugin } from "../interfaces/IPlugin.ts";
import type { IIsEnabled } from "../interfaces/IIsEnabled.ts";
import type { IPluginInput } from "../interfaces/IPluginInput.ts";
import { brand } from "./brand.ts";

/** What `definePlugin` takes, for any extension point. */
interface IAnyPluginInput {
  /** The small static data. */
  readonly meta?: unknown;
  /** Loads the component or the value. */
  readonly load?: (() => Promise<unknown>) | undefined;
  /** Position among the plugins. */
  readonly order?: number | undefined;
  /** Whether the plugin is active. */
  readonly isEnabled?: IIsEnabled | undefined;
}

/**
 * Defines a plugin: one contribution of a module to one extension point. Its
 * `meta` and `load` are typed from the extension point; `order` (default `0`)
 * and `isEnabled` are optional.
 *
 * ```ts
 * definePlugin(serverTabs, {
 *   meta: { label: { en: "Costs", de: "Kosten" } },
 *   order: 20,
 *   load: () => import("./components/CostsTab.tsx").then((file) => file.CostsTab),
 * });
 * ```
 * @param extensionPoint The extension point the plugin is for.
 * @param plugin The `meta`, `load`, `order` and `isEnabled` of the plugin.
 * @returns The frozen plugin, for the `plugins` of `defineModule`.
 */
export function definePlugin<TPoint extends IExtensionPoint>(
  extensionPoint: TPoint,
  plugin: IPluginInput<TPoint>,
): IPlugin<TPoint> {
  const { meta, load, order = 0, isEnabled }: IAnyPluginInput = plugin;
  return brand(
    {
      extensionPoint,
      meta,
      order,
      ...(isEnabled === undefined ? {} : { isEnabled }),
      ...(load === undefined ? {} : { load }),
    },
    SDK_BRANDS.plugin,
  );
}
