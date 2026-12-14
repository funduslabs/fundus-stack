import type { ICandidate } from "../interfaces/ICandidate.ts";
import type { IRegistryState } from "../interfaces/IRegistryState.ts";

/**
 * The enabled plugins of enabled modules for one version of an extension
 * point that passed the check against the owner's definition, in
 * registration order: by the position of their modules, then by
 * their position in the configuration.
 * @param state The registry.
 * @param extensionPoint The id and version.
 * @returns The candidates in registration order.
 */
export function candidatesOf(
  state: IRegistryState,
  extensionPoint: { readonly id: string; readonly version: number },
): readonly ICandidate[] {
  return state.modules
    .filter(({ isEnabled }) => isEnabled)
    .flatMap((module) =>
      module.plugins
        .filter(
          ({ plugin, isEnabled, owner }) =>
            isEnabled &&
            owner?.isOk === true &&
            plugin.extensionPoint.id === extensionPoint.id &&
            plugin.extensionPoint.version === extensionPoint.version,
        )
        .map((plugin) => ({ module, plugin })),
    );
}
