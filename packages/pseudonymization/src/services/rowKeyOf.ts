import type { ISubjectRow } from "../interfaces/ISubjectRow.ts";
import { deriveKey } from "./deriveKey.ts";

/**
 * The key of one row: used for this row's encryptions only.
 *
 * @param tenantKey - The tenant key of the row's key version.
 * @param row - The row to derive the key for.
 * @returns The 32-byte row key.
 */
export function rowKeyOf(tenantKey: Uint8Array, row: ISubjectRow): Buffer {
  return deriveKey(deriveKey(tenantKey, ["encryption"]), ["row", row.tenantId, row.pseudonym]);
}
