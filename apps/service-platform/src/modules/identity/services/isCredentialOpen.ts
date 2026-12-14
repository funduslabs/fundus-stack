import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { CredentialCheckInput } from "../interfaces/CredentialCheckInput.ts";
import { isSessionOpen } from "../repositories/isSessionOpen.ts";
import { isTokenOpen } from "../repositories/isTokenOpen.ts";
import { operatorPartition } from "../../../shared/operatorPartition.ts";

/**
 * Whether the browser session or the personal access token or API token a
 * principal authenticated with is still open (not signed out, revoked or
 * expired). Other credentials are not stored here and count as open: OAuth
 * access tokens are checked by the oauth module, product JWTs and product
 * credentials only expire.
 */
export async function isCredentialOpen(
  context: ApplicationContext,
  input: CredentialCheckInput,
): Promise<boolean> {
  const { principal, at } = input;
  const { credential } = principal;
  if (credential.type !== "session" && credential.type !== "token") return true;
  const tenantId = principal.type === "operator" ? operatorPartition : principal.tenantId;
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      credential.type === "session"
        ? isSessionOpen(transaction, { sessionId: credential.sessionId, at })
        : isTokenOpen(transaction, { tokenId: credential.tokenId, at }),
  });
}
