import type { ISubjectLock } from "../interfaces/ISubjectLock.ts";

/**
 * Takes the subject lock: a transaction-scoped advisory
 * lock derived from the subject's `lookup` under the current key version.
 * Whoever writes or discloses what is stored of a subject takes it `exclusive`;
 * an assignment that finds the subject's pseudonym takes it `shared`, so a
 * person's calls do not wait for each other, only for an erasure or a rotation.
 * Never take it `shared` and then `exclusive` in one transaction: two that do deadlock.
 *
 * @param lock - The tenant transaction, the lock scope, the tenant and the subject's `lookup` to lock.
 * @param lock.sql - The product's tenant transaction.
 * @param lock.scope - The lock scope of the product's tables.
 * @param lock.tenantId - The tenant of the subject.
 * @param lock.lookup - The subject's `lookup` under the current key version.
 * @param lock.mode - `shared` to only keep writers of the subject away; `exclusive` by default.
 */
export async function lockSubject({ sql, scope, tenantId, lookup, mode }: ISubjectLock): Promise<void> {
  const take = mode === "shared" ? "pg_advisory_xact_lock_shared" : "pg_advisory_xact_lock";
  await sql.query(`select ${take}(hashtextextended($1, 0))`, [
    JSON.stringify(["fundus-psn", scope, tenantId, lookup]),
  ]);
}
