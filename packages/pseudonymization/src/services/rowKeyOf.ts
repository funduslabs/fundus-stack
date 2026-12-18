import type { SubjectRow } from "../interfaces/SubjectRow.ts";
import { deriveKey } from "../deriveKey.ts";

/** The key of one row: used for this row's encryptions only. */
export function rowKeyOf(tenantKey: Uint8Array, row: SubjectRow): Buffer {
  return deriveKey(deriveKey(tenantKey, ["encryption"]), ["row", row.tenantId, row.pseudonym]);
}
