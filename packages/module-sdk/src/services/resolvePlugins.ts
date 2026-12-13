import type { IExtensionPoint } from "../interfaces/IExtensionPoint.ts";
import type { IRegistryState } from "../interfaces/IRegistryState.ts";
import type { IResolvedPlugin } from "../interfaces/IResolvedPlugin.ts";
import { candidatesOf } from "./candidatesOf.ts";
import { offeredExtensionPoints } from "./offeredExtensionPoints.ts";

/**
 * The plugins `usePlugin` returns for an extension point: none when nobody
 * offers it in this version; otherwise the enabled plugins of enabled
 * modules sorted by `order`, then in registration order, and for an
 * extension point for exactly one plugin only the first enabled plugin in
 * registration order.
 * @param state The registry.
 * @param extensionPoint The extension point.
 * @returns The plugins.
 */
export function resolvePlugins(
  state: IRegistryState,
  extensionPoint: IExtensionPoint,
): readonly IResolvedPlugin[] {
  const offered = offeredExtensionPoints(state).get(extensionPoint.id)?.get(extensionPoint.version);
  if (offered === undefined) return [];
  const candidates = candidatesOf(state, offered);
  if (!offered.isMultiple) return candidates.slice(0, 1).map(({ plugin }) => plugin.resolved);
  // Array sorting is stable: plugins of the same order keep their registration order.
  return candidates
    .toSorted((a, b) => a.plugin.plugin.order - b.plugin.plugin.order)
    .map(({ plugin }) => plugin.resolved);
}
