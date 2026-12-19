import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { ISetUserMfaEnabledArgs } from "../interfaces/ISetUserMfaEnabledArgs.ts";
import { directoryUser } from "../tables/directoryUser.ts";

/**
 * Sets `isMfaEnabled` of a user, in the transaction in which the identity
 * module activates or removes its authenticator apps.
 *
 * @param transaction - The tenant transaction the user is updated in.
 * @param input - The user and whether multi-factor authentication is now enabled.
 */
export async function setUserMfaEnabled(
  transaction: ITenantTransaction,
  input: ISetUserMfaEnabledArgs,
): Promise<void> {
  await transaction.database
    .update(directoryUser)
    .set({ isMfaEnabled: input.isMfaEnabled })
    .where(and(eq(directoryUser.tenantId, transaction.tenantId), eq(directoryUser.id, input.userId)));
}
