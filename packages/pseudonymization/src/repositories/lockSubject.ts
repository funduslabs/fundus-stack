import type { IPseudonymSql } from "../interfaces/IPseudonymSql.ts";

/**
 * Takes the subject lock (ADR 0013 §1.2): a transaction-scoped advisory
 * lock derived from the subject's `lookup` under the current key version.
 * Assignment, erasure and the rotation job of one subject never interleave.
 */
export async function lockSubject(
  sql: IPseudonymSql,
  scope: string,
  tenantId: string,
  lookup: string,
): Promise<void> {
  await sql.query("select pg_advisory_xact_lock(hashtextextended($1, 0))", [
    JSON.stringify(["fundus-psn", scope, tenantId, lookup]),
  ]);
}
