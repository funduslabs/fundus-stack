import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { findServiceAccountById } from "../../../repositories/findServiceAccountById.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import { serviceAccountStatusOf } from "../../../services/serviceAccountStatusOf.ts";
import type { ActivePrincipalInput } from "../interfaces/ActivePrincipalInput.ts";
import type { Principal } from "../../../interfaces/Principal.ts";

/**
 * The principal a credential names, while it may still act: an active
 * user, or an active, unexpired service account. A deactivated user, or a
 * suspended, expired or deleted service account, has none, so its
 * credentials stop working at once.
 */
export async function activePrincipalOf(
  transaction: TenantTransaction,
  input: ActivePrincipalInput,
): Promise<Principal | undefined> {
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
