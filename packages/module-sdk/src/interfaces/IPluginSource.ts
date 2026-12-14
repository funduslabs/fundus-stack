import type { IExtensionPoint } from "./IExtensionPoint.ts";
import type { IResolvedPlugin } from "./IResolvedPlugin.ts";

/** Where `usePlugin` reads plugins from: the registry of the host. */
export interface IPluginSource {
  /** The enabled plugins of an extension point, sorted; the same array until something changes. */
  readonly resolve: (extensionPoint: IExtensionPoint) => readonly IResolvedPlugin[];
  /** Calls `listener` whenever the plugins change; returns the function that unsubscribes. */
  readonly subscribe: (listener: () => void) => () => void;
}
