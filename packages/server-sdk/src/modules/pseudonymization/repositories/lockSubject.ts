import type { ISubjectLock } from "../interfaces/ISubjectLock.ts";

/**
 * Takes the subject lock: a transaction-scoped advisory
 * lock derived from the subject's `lookup` under the current key version.
 * Assignment, erasure and the rotation job of one subject never interleave.
 *
 * @param lock - The tenant transaction, the lock scope, the tenant and the subject's `lookup` to lock.
 * @param lock.sql - The product's tenant transaction.
 * @param lock.scope - The lock scope of the product's tables.
 * @param lock.tenantId - The tenant of the subject.
 * @param lock.lookup - The subject's `lookup` under the current key version.
 */
export async function lockSubject({ sql, scope, tenantId, lookup }: ISubjectLock): Promise<void> {
  await sql.query("select pg_advisory_xact_lock(hashtextextended($1, 0))", [
    JSON.stringify(["fundus-psn", scope, tenantId, lookup]),
  ]);
}
