import type { IAssociatedData } from "../../secrets/interfaces/IAssociatedData.ts";

/**
 * What a stored tenant key is bound to, so it does not decrypt for another tenant or version.
 *
 * @param tenantId - The tenant of the key.
 * @param version - The key version.
 * @returns The associated data for the envelope encryption.
 */
export function tenantKeyAssociatedData(tenantId: string, version: number): IAssociatedData {
  return { tenantId, record: "pseudonym_key", id: String(version) };
}
