import { lt } from "drizzle-orm";
import type { IPlatformTransaction } from "../../../interfaces/IPlatformTransaction.ts";
import type { IDeleteExpired } from "../interfaces/IDeleteExpired.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Deletes the sign-ins of every partition that expired before the given time,
 * in a transaction of the session purge worker.
 *
 * @param database - The worker's transaction, not bound to one tenant.
 * @param input - The time before which a sign-in must have expired to be deleted.
 */
export async function deleteExpiredSignIns(
  database: IPlatformTransaction,
  input: IDeleteExpired,
): Promise<void> {
  await database.delete(identitySignIn).where(lt(identitySignIn.expiresAt, input.expiredBefore));
}
