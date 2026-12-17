import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../shared/database/interfaces/TenantTransaction.ts";
import type { RecordSignInInput } from "../interfaces/RecordSignInInput.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * Sets `lastSignInAt` of a user.
 */
export async function recordUserSignIn(
  transaction: TenantTransaction,
  input: RecordSignInInput,
): Promise<void> {
  await transaction.database
    .update(directoryUser)
    .set({ lastSignInAt: input.at })
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)));
}
