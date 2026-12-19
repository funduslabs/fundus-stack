import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import { serviceAccountStatusOf } from "../../../services/serviceAccountStatusOf.ts";
import type { IActivePrincipalOfArgs } from "../interfaces/IActivePrincipalOfArgs.ts";
import type { IPrincipal } from "../../../interfaces/IPrincipal.ts";

/**
 * The principal a credential names, while it may still act: an active
 * user, or an active, unexpired service account. A deactivated user, or a
 * suspended, expired or deleted service account, has none, so its
 * credentials stop working at once.
 *
 * @param transaction - The tenant transaction the user or service account is read in.
 * @param input - The kind and id of the subject and the credential the principal carries.
 * @returns The principal, or `undefined` when the subject may no longer act.
 */
export async function activePrincipalOf(
  transaction: ITenantTransaction,
  input: IActivePrincipalOfArgs,
): Promise<IPrincipal | undefined> {
  const { credential } = input;
  const tenantId = transaction.tenantId;
  if (input.principalType === "user") {
    const user = await findUserById(transaction, { userId: input.subjectId });
    if (user?.status !== "active") return undefined;
    return { type: "user", id: user.id, tenantId, email: user.email, credential };
  }
  const serviceAccount = await findServiceAccountById(transaction, { serviceAccountId: input.subjectId });
  if (serviceAccount === undefined || serviceAccountStatusOf(serviceAccount, new Date()) !== "active") {
    return undefined;
  }
  return { type: "service_account", id: serviceAccount.id, tenantId, credential };
}
