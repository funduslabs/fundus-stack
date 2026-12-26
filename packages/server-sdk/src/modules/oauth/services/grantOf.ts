import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { encryptSecret } from "../../secrets/services/encryptSecret.ts";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import type { IGrantOfArgs } from "../interfaces/IGrantOfArgs.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IOAuthGrant } from "../interfaces/IOAuthGrant.ts";

/**
 * The encrypted grant of a token response. On a refresh without a new
 * refresh token (no rotation) the previous one stays; so do the previous
 * scopes when the response names none.
 *
 * @param context - The client's configuration with the key ring.
 * @param input - The token response, the previous grant if any, and what the tokens are bound to.
 * @returns The grant with encrypted tokens, its expiry and scopes, or the error of the encryption.
 */
export function grantOf(context: IOAuthContext, input: IGrantOfArgs): IResult<IOAuthGrant, IError> {
  const { tokens, previous } = input;
  const encrypt = (
    plaintext: string,
    use: "oauth_access_token" | "oauth_refresh_token",
  ): IResult<string, IError> => {
    const associatedData = grantAssociatedDataOf({ ...input, use });
    if (!associatedData.isOk) return associatedData;
    return encryptSecret({ keyRing: context.keyRing, plaintext, associatedData: associatedData.value });
  };
  const refreshToken =
    tokens.refresh_token === undefined
      ? ok(previous?.refreshToken)
      : encrypt(tokens.refresh_token, "oauth_refresh_token");
  if (!refreshToken.isOk) return refreshToken;
  const accessToken = encrypt(tokens.access_token, "oauth_access_token");
  if (!accessToken.isOk) return accessToken;
  const scopes = tokens.scope === undefined ? previous?.scopes : tokens.scope.split(" ").filter(Boolean);
  return ok({
    issuer: input.issuer,
    clientId: input.clientId,
    accessToken: accessToken.value,
    ...(refreshToken.value === undefined ? {} : { refreshToken: refreshToken.value }),
    ...(tokens.expires_in === undefined
      ? {}
      : { expiresAt: new Date(Date.now() + tokens.expires_in * 1000) }),
    ...(scopes === undefined ? {} : { scopes }),
  });
}
