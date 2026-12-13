import type { IExtensionPoint } from "../interfaces/IExtensionPoint.ts";
import type { IRegistryState } from "../interfaces/IRegistryState.ts";

/**
 * The extension points offered now: those of the host and of every enabled
 * module, by id and version.
 * @param state The registry.
 * @returns The offered extension points by id, then by version.
 */
export function offeredExtensionPoints(
  state: IRegistryState,
): ReadonlyMap<string, ReadonlyMap<number, IExtensionPoint>> {
  const offered = new Map<string, Map<number, IExtensionPoint>>();
  const owned = state.modules
    .filter(({ isEnabled }) => isEnabled)
    .flatMap(({ module }) => module.extensionPoints ?? []);
  for (const extensionPoint of [...state.hostExtensionPoints, ...owned]) {
    const versions = offered.get(extensionPoint.id) ?? new Map<number, IExtensionPoint>();
    versions.set(extensionPoint.version, extensionPoint);
    offered.set(extensionPoint.id, versions);
  }
  return offered;
}
