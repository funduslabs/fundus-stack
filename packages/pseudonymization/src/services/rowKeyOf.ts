import type { ISubjectRow } from "../interfaces/ISubjectRow.ts";
import { deriveKey } from "./deriveKey.ts";

/** The key of one row: used for this row's encryptions only. */
export function rowKeyOf(tenantKey: Uint8Array, row: ISubjectRow): Buffer {
  return deriveKey(deriveKey(tenantKey, ["encryption"]), ["row", row.tenantId, row.pseudonym]);
}
