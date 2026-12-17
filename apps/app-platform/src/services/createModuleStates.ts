import type { IHostModule } from "../interfaces/IHostModule.ts";
import type { IHostModuleState } from "../interfaces/IHostModuleState.ts";
import type { IModuleStates } from "../interfaces/IModuleStates.ts";

/**
 * The states of the modules, starting as `loading`, and who is told when one changes.
 *
 * @param modules The modules of the tenant.
 * @returns The states and their listeners.
 */
export function createModuleStates(modules: readonly IHostModule[]): IModuleStates {
  let states: readonly IHostModuleState[] = modules.map((module) => ({ module, status: "loading" }));
  const listeners = new Set<() => void>();
  return {
    states: () => states,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update: (slug, next) => {
      states = states.map((state) =>
        state.module.slug === slug ? { module: state.module, ...next } : state,
      );
      for (const listener of listeners) listener();
    },
  };
}
