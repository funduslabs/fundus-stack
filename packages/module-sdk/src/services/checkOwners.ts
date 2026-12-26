import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRegistryState } from "../interfaces/IRegistryState.ts";
import { checkAgainstOwner } from "./checkAgainstOwner.ts";
import { definedExtensionPoints } from "./definedExtensionPoints.ts";

/**
 * Checks every registered plugin that has not been checked against its
 * owner yet and whose owner is known now: the host, or a registered module.
 * @param state The registry.
 * @returns The results by the key of the plugin.
 */
export async function checkOwners(
  state: IRegistryState,
): Promise<ReadonlyMap<string, IResult<unknown, string>>> {
  const defined = definedExtensionPoints(state);
  const results = new Map<string, IResult<unknown, string>>();
  for (const { plugin, owner, resolved } of state.modules.flatMap(({ plugins }) => plugins)) {
    const definition = defined.get(`${plugin.extensionPoint.id}@${plugin.extensionPoint.version}`);
    if (owner !== undefined || definition === undefined) continue;
    results.set(resolved.key, await checkAgainstOwner(plugin, definition));
  }
  return results;
}
