import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRegistryState } from "../interfaces/IRegistryState.ts";

/**
 * The registry with the results of `checkOwners`: each checked plugin keeps
 * the result, and `usePlugin` gets the `meta` the owner's schema returned.
 * @param state The registry, which may have changed while the owners were checked.
 * @param results The results by the key of the plugin.
 * @returns The registry with the results.
 */
export function applyOwnerChecks(
  state: IRegistryState,
  results: ReadonlyMap<string, IResult<unknown, string>>,
): IRegistryState {
  const modules = state.modules.map((module) => ({
    ...module,
    plugins: module.plugins.map((registered) => {
      const owner = results.get(registered.resolved.key);
      if (owner === undefined || registered.owner !== undefined) return registered;
      const meta = owner.isOk ? owner.value : registered.resolved.meta;
      return { ...registered, owner, resolved: Object.freeze({ ...registered.resolved, meta }) };
    }),
  }));
  return { ...state, modules };
}
