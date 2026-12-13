import type { IExtensionPoint } from "./IExtensionPoint.ts";
import type { IRegistryState } from "./IRegistryState.ts";
import type { IResolvedPlugin } from "./IResolvedPlugin.ts";

/** The state of a registry, with its subscribers and the plugins resolved since the last change. */
export interface IRegistryStore {
  /** The current state. */
  get(): IRegistryState;
  /** Replaces the state and tells every subscriber. */
  update(next: IRegistryState): void;
  /** The plugins of an extension point; the same array until the state changes. */
  resolve(extensionPoint: IExtensionPoint): readonly IResolvedPlugin[];
  /** Calls `listener` on every change; returns the function that unsubscribes. */
  subscribe(listener: () => void): () => void;
}
