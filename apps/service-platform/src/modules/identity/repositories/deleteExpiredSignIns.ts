import { lt } from "drizzle-orm";
import type { IPlatformTransaction } from "../../../interfaces/IPlatformTransaction.ts";
import type { IDeleteExpired } from "../interfaces/IDeleteExpired.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Deletes the sign-ins of every partition that expired before the given time,
 * in a transaction of the session purge worker.
 */
export async function deleteExpiredSignIns(
  database: IPlatformTransaction,
  input: IDeleteExpired,
): Promise<void> {
  await database.delete(identitySignIn).where(lt(identitySignIn.expiresAt, input.expiredBefore));
}
