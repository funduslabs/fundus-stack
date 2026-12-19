import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IRecordUserSignInArgs } from "../interfaces/IRecordUserSignInArgs.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * Sets `lastSignInAt` of a user.
 *
 * @param transaction - The tenant transaction the user is updated in.
 * @param input - The user and the time of the sign-in.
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
