import { encryptSecret } from "../encryptSecret.ts";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import type { GrantOfInput } from "./interfaces/GrantOfInput.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import type { OAuthGrant } from "./interfaces/OAuthGrant.ts";

/**
 * The encrypted grant of a token response. On a refresh without a new
 * refresh token (no rotation) the previous one stays; so do the previous
 * scopes when the response names none.
 */
export function grantOf(context: OAuthContext, input: GrantOfInput): OAuthGrant {
  const { tokens, previous } = input;
  const encrypt = (plaintext: string, use: "oauth_access_token" | "oauth_refresh_token"): string =>
    encryptSecret({
      keyRing: context.keyRing,
      plaintext,
      associatedData: grantAssociatedDataOf({ ...input, use }),
    });
  const refreshToken =
    tokens.refresh_token === undefined
      ? previous?.refreshToken
      : encrypt(tokens.refresh_token, "oauth_refresh_token");
  const scopes = tokens.scope === undefined ? previous?.scopes : tokens.scope.split(" ").filter(Boolean);
  return {
    issuer: input.issuer,
    clientId: input.clientId,
    accessToken: encrypt(tokens.access_token, "oauth_access_token"),
    ...(refreshToken === undefined ? {} : { refreshToken }),
    ...(tokens.expires_in === undefined
      ? {}
      : { expiresAt: new Date(Date.now() + tokens.expires_in * 1000) }),
    ...(scopes === undefined ? {} : { scopes }),
  };
}
