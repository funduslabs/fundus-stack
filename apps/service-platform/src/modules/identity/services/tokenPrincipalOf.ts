import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findServiceAccountById, findUserById, serviceAccountStatusOf } from "../../directory/index.ts";
import type { Principal } from "../interfaces/Principal.ts";
import type { TokenPrincipalInput } from "../interfaces/TokenPrincipalInput.ts";

/**
 * The principal a token identifies, while it may still act: an active user
 * (personal access token) or an active, unexpired service account (API
 * token). A deactivated user, or a suspended, expired or deleted service
 * account, has none, so its tokens stop working at once.
 */
export async function tokenPrincipalOf(
  _context: RequestContext,
  input: TokenPrincipalInput,
): Promise<Principal | undefined> {
  const { transaction, token } = input;
  const credential = { type: "token" as const, tokenId: token.id };
  const tenantId = transaction.tenantId;
  if (token.principalType === "user") {
    const user = await findUserById(transaction, { userId: token.subjectId });
    if (user?.status !== "active") return undefined;
    return { type: "user", id: user.id, tenantId, email: user.email, credential };
  }
  const serviceAccount = await findServiceAccountById(transaction, { serviceAccountId: token.subjectId });
  if (serviceAccount === undefined || serviceAccountStatusOf(serviceAccount, new Date()) !== "active") {
    return undefined;
  }
  return { type: "service_account", id: serviceAccount.id, tenantId, credential };
}
