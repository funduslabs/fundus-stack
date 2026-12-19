import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { isCredentialOpen } from "./isCredentialOpen.ts";
import { isOAuthAccessTokenOpen } from "./isOAuthAccessTokenOpen.ts";

/**
 * Whether the credential an event stream was opened with is still open:
 * its browser session, service-account access token or OAuth access
 * token was not signed out, revoked or expired since. A stream without a
 * principal has none.
 *
 * @param context - The request context of the stream, with the principal whose credential is checked.
 * @returns `true` while the credential is open, `false` without a principal.
 */
export async function isStreamCredentialOpen(context: IRequestContext): Promise<boolean> {
  const { principal } = context;
  if (principal === undefined) return false;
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
