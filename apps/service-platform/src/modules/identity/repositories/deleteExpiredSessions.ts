import { lt } from "drizzle-orm";
import type { PlatformTransaction } from "../../../shared/database/interfaces/PlatformTransaction.ts";
import type { DeleteExpiredInput } from "../interfaces/DeleteExpiredInput.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * Deletes the sessions of every partition that expired before the given time,
 * in a transaction of the session purge worker.
 */
export async function deleteExpiredSessions(
  database: PlatformTransaction,
  input: DeleteExpiredInput,
): Promise<void> {
  await database.delete(identitySession).where(lt(identitySession.expiresAt, input.expiredBefore));
}
