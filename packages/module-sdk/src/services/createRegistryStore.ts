import type { IRegistryState } from "../interfaces/IRegistryState.ts";
import type { IRegistryStore } from "../interfaces/IRegistryStore.ts";
import type { IResolvedPlugin } from "../interfaces/IResolvedPlugin.ts";
import { resolvePlugins } from "./resolvePlugins.ts";

/**
 * The store of a plugin registry: the state, its subscribers and a cache of
 * resolved plugins, so `usePlugin` gets the same array until something changes.
 * @param initial The first state.
 * @returns The store.
 */
export function createRegistryStore(initial: IRegistryState): IRegistryStore {
  let state = initial;
  let resolved = new Map<string, readonly IResolvedPlugin[]>();
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    update(next) {
      state = next;
      resolved = new Map();
      for (const listener of listeners) listener();
    },
    resolve(extensionPoint) {
      const key = `${extensionPoint.id}@${extensionPoint.version}`;
      const plugins = resolved.get(key) ?? resolvePlugins(state, extensionPoint);
      resolved.set(key, plugins);
      return plugins;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
