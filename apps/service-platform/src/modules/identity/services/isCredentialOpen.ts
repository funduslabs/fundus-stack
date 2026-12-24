import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { OPERATOR_PARTITION } from "../../../constants/OPERATOR_PARTITION.ts";
import type { IIsCredentialOpenArgs } from "../interfaces/IIsCredentialOpenArgs.ts";
import { isServiceAccountTokenOpen } from "../repositories/isServiceAccountTokenOpen.ts";
import { isSessionOpen } from "../repositories/isSessionOpen.ts";

/**
 * Whether the browser session or the access token of a service account a
 * principal authenticated with is still open (not signed out, revoked or
 * expired). A JWT of the gateway does not say which session or token is
 * behind it and counts as open: the gateway closes an event stream it opened
 * with one when that session or token is revoked (policy § 9.5 (2)).
 * Other credentials are not stored here and count as open: OAuth
 * access tokens of users are checked by the oauth module, product JWTs and
 * product credentials only expire.
 *
 * @param context - The work context the tenant transaction is opened with.
 * @param input - The principal with its credential and the moment it must still be open.
 * @returns `true` while the credential is open.
 */
export async function isCredentialOpen(
  context: IWorkContext,
  input: IIsCredentialOpenArgs,
): Promise<boolean> {
  const { principal, at } = input;
  const { credential } = principal;
  if (credential.type !== "session" && credential.type !== "serviceAccountToken") return true;
  const isWithoutTenant = principal.type === "operator" || principal.tenantId === undefined;
  const tenantId = isWithoutTenant ? OPERATOR_PARTITION : principal.tenantId;
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      credential.type === "session"
        ? isSessionOpen(transaction, { sessionId: credential.sessionId, at })
        : isServiceAccountTokenOpen(transaction, { tokenId: credential.tokenId, at }),
  });
}
