import { lt } from "drizzle-orm";
import type { PlatformTransaction } from "../../../shared/database/interfaces/PlatformTransaction.ts";
import type { DeleteExpiredInput } from "../interfaces/DeleteExpiredInput.ts";
import { identitySignIn } from "../tables/identitySignIn.ts";

/**
 * Deletes the sign-ins of every partition that expired before the given time,
 * in a transaction of the session purge worker.
 */
export async function deleteExpiredSignIns(
  database: PlatformTransaction,
  input: DeleteExpiredInput,
): Promise<void> {
  await database.delete(identitySignIn).where(lt(identitySignIn.expiresAt, input.expiredBefore));
}
