import { sql } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";

/**
 * Serialises, until the transaction ends, every change of the transaction's
 * tenant that single sign-on depends on: enforcing it, disabling or deleting
 * an identity provider, and deactivating, deleting or taking the flag from a
 * break-glass user. Each of them counts what is left after taking this
 * lock, so two of them cannot both remove the last one. An advisory lock,
 * not a row lock: every change locks its rows first, the tenant's among them
 * (enforcing locks it, a change of a feature that is off in demos shares it),
 * and this lock after them, and no holder of this lock waits for a row, so they
 * cannot deadlock.
 *
 * @param transaction - The transaction of the tenant, which holds the lock until it ends.
 */
export async function lockSsoSignIn(transaction: ITenantTransaction): Promise<void> {
  await transaction.database.execute(
    sql`select pg_advisory_xact_lock(hashtextextended(${`sso_sign_in:${transaction.tenantId}`}, 0))`,
  );
}
