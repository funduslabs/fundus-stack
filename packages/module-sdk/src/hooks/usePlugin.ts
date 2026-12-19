import { useContext, useSyncExternalStore } from "react";
import type { IExtensionPoint } from "../interfaces/IExtensionPoint.ts";
import type { IResolvedPlugin } from "../interfaces/IResolvedPlugin.ts";
import type { IUsePluginResult } from "../interfaces/IUsePluginResult.ts";
import { PluginSourceContext } from "../providers/PluginSourceContext.ts";

/** The result without a registry: no plugins. */
const NO_PLUGINS: readonly IResolvedPlugin[] = [] as const;

/** Subscribes to nothing, without a registry. */
function subscribeToNothing(): () => void {
  return () => undefined;
}

/**
 * The enabled plugins of an extension point, of enabled modules, sorted by
 * `order`, then by the registration order of their modules, then by their
 * position in the configuration. It updates when that changes. A `component`
 * plugin has `Component`, ready to render; a `value` plugin has `load()`.
 *
 * ```tsx
 * const tabs = usePlugin(serverTabs);
 * return tabs.map(({ key, Component }) => <Component key={key} serverId={serverId} />);
 * ```
 * @param extensionPoint The extension point.
 * @returns A list for `isMultiple: true`, empty without a plugin; otherwise one plugin or `undefined`.
 */
export function usePlugin<TPoint extends IExtensionPoint>(extensionPoint: TPoint): IUsePluginResult<TPoint>;
/**
 * The enabled plugins of an extension point, in their sorted order.
 *
 * @param extensionPoint - The extension point.
 * @returns A list for `isMultiple: true`, otherwise the first plugin or `undefined`.
 */
export function usePlugin(extensionPoint: IExtensionPoint): unknown {
  const source = useContext(PluginSourceContext);
  const plugins = useSyncExternalStore(
    source?.subscribe ?? subscribeToNothing,
    () => source?.resolve(extensionPoint) ?? NO_PLUGINS,
  );
  return extensionPoint.isMultiple ? plugins : plugins[0];
}
