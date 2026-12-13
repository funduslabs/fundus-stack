import type { IExtensionPoint } from "../interfaces/IExtensionPoint.ts";
import type { IRegistryState } from "../interfaces/IRegistryState.ts";

/**
 * The definitions of the owners: the extension points of the host and of
 * every registered module, enabled or not, by `<id>@<version>`.
 * @param state The registry.
 * @returns The owners' definitions.
 */
export function definedExtensionPoints(state: IRegistryState): ReadonlyMap<string, IExtensionPoint> {
  const owned = state.modules.flatMap(({ module }) => module.extensionPoints ?? []);
  return new Map(
    [...state.hostExtensionPoints, ...owned].map((extensionPoint) => [
      `${extensionPoint.id}@${extensionPoint.version}`,
      extensionPoint,
    ]),
  );
}
