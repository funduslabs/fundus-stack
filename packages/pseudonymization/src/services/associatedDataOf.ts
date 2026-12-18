import { schemeLabel } from "../constants/schemeLabel.ts";
import type { SubjectRow } from "../interfaces/SubjectRow.ts";
import { lengthPrefixed } from "../lengthPrefixed.ts";

/** Scheme, tenant, pseudonym and key version, length-prefixed. */
export function associatedDataOf(row: SubjectRow): Buffer {
  return lengthPrefixed([schemeLabel, row.tenantId, row.pseudonym, String(row.keyVersion)]);
}
