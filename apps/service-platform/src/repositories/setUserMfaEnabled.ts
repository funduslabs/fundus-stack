import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { ISetUserMfaEnabledArgs } from "../interfaces/ISetUserMfaEnabledArgs.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * Sets `mfaEnabled` of a user, in the transaction in which the identity
 * module activates or removes its authenticator apps.
 */
export async function setUserMfaEnabled(
  transaction: ITenantTransaction,
  input: ISetUserMfaEnabledArgs,
): Promise<void> {
  await transaction.database
    .update(directoryUser)
    .set({ mfaEnabled: input.mfaEnabled })
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)));
}
