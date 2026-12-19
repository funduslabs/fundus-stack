import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IRecordUserSignInArgs } from "../interfaces/IRecordUserSignInArgs.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * Sets `lastSignInAt` of a user.
 */
export async function recordUserSignIn(
  transaction: ITenantTransaction,
  input: IRecordUserSignInArgs,
): Promise<void> {
  await transaction.database
    .update(directoryUser)
    .set({ lastSignInAt: input.at })
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)));
}
