import { lt } from "drizzle-orm";
import type { IPlatformTransaction } from "../../../interfaces/IPlatformTransaction.ts";
import type { IDeleteExpired } from "../interfaces/IDeleteExpired.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Deletes the sessions of every partition that expired before the given time,
 * in a transaction of the session purge worker.
 */
export async function deleteExpiredSessions(
  database: IPlatformTransaction,
  input: IDeleteExpired,
): Promise<void> {
  await database.delete(identitySession).where(lt(identitySession.expiresAt, input.expiredBefore));
}
