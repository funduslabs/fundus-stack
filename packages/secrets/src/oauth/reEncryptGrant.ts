import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { OAuthGrant } from "./interfaces/OAuthGrant.ts";
import type { ReEncryptGrantInput } from "./interfaces/ReEncryptGrantInput.ts";
import { reEncryptWithKeyRings } from "./reEncryptWithKeyRings.ts";

/**
 * Moves a stored grant's tokens to the active key of the client's key
 * ring, with the same binding. The same object comes back when both
 * tokens already are under it, so a migration writes only what changed.
 */
export function reEncryptGrant(context: OAuthContext, input: ReEncryptGrantInput): OAuthGrant {
  const { grant } = input;
  const reEncrypt = (ciphertext: string, use: "oauth_access_token" | "oauth_refresh_token"): string =>
    reEncryptWithKeyRings(
      context,
      ciphertext,
      grantAssociatedDataOf({ ...grant, owner: input.owner, associatedData: input.associatedData, use }),
    );
  const accessToken = reEncrypt(grant.accessToken, "oauth_access_token");
  const refreshToken =
    grant.refreshToken === undefined ? undefined : reEncrypt(grant.refreshToken, "oauth_refresh_token");
  if (accessToken === grant.accessToken && refreshToken === grant.refreshToken) return grant;
  return { ...grant, accessToken, ...(refreshToken === undefined ? {} : { refreshToken }) };
}
