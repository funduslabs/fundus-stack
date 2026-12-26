import type { ISecretLocation } from "@fundusstack/server-sdk/secrets";
import type { ISecretSource } from "../interfaces/ISecretSource.ts";

/**
 * The key of a value in the cache. It names the version of the source, so a
 * change of the source, which another replica may have made, ends what was
 * cached before.
 *
 * @param source - The source.
 * @param location - The path in the source and the name.
 * @returns The key.
 */
export function sourceValueKeyOf(
  source: Pick<ISecretSource, "tenantId" | "id" | "updatedAt">,
  location: ISecretLocation,
): string {
  const { tenantId, id, updatedAt } = source;
  return JSON.stringify([tenantId, id, updatedAt.getTime(), location.path, location.name]);
}
