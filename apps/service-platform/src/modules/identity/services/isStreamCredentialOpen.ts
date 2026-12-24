import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { isCredentialOpen } from "./isCredentialOpen.ts";
import { isOAuthAccessTokenOpen } from "./isOAuthAccessTokenOpen.ts";

/**
 * Whether the credential an event stream was opened with is still open:
 * its browser session, service-account access token or OAuth access
 * token was not signed out, revoked or expired since. A stream without a
 * principal has none. A stream opened while a service filled the demo ends
 * with the filling, whatever opened it, so nobody listens to the demo after
 * the hand-over.
 *
 * @param context - The request context of the stream, with the principal whose credential is checked.
 * @returns `true` while the credential is open, `false` without a principal.
 */
export async function isStreamCredentialOpen(context: IRequestContext): Promise<boolean> {
  const { principal } = context;
  if (principal === undefined || !(await isPhaseUnchanged(context))) return false;
  const at = new Date();
  if (principal.type === "user" && principal.credential.type === "oauthAccessToken") {
    return isOAuthAccessTokenOpen(context, {
      tenantId: principal.tenantId,
      tokenId: principal.credential.tokenId,
      at,
    });
  }
  return isCredentialOpen(context, { principal, at });
}

/** Whether the demo of the stream is still in the phase the stream was opened in; every other tenant always is. */
async function isPhaseUnchanged(context: IRequestContext): Promise<boolean> {
  const { tenant } = context;
  if (tenant === undefined || tenant.phase === "handed_over") return true;
  return (await findTenantById({ tenantId: tenant.id }))?.phase === tenant.phase;
}
