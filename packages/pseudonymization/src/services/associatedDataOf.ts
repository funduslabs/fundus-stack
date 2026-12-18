import { SCHEME_LABEL } from "../constants/SCHEME_LABEL.ts";
import type { ISubjectRow } from "../interfaces/ISubjectRow.ts";
import { lengthPrefixed } from "./lengthPrefixed.ts";

/** Scheme, tenant, pseudonym and key version, length-prefixed. */
export function associatedDataOf(row: ISubjectRow): Buffer {
  return lengthPrefixed([SCHEME_LABEL, row.tenantId, row.pseudonym, String(row.keyVersion)]);
}
