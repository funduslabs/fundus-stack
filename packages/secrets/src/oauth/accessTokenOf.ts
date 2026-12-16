import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import type { AccessTokenOfInput } from "./interfaces/AccessTokenOfInput.ts";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import { decryptWithKeyRings } from "./decryptWithKeyRings.ts";

/**
 * The plain access token of a stored grant, for the `Authorization`
 * header of a call to the target. Never log or store it.
 */
export function accessTokenOf(context: OAuthContext, input: AccessTokenOfInput): string {
  const { grant } = input;
  return decryptWithKeyRings(context, {
    ciphertext: grant.accessToken,
    associatedData: grantAssociatedDataOf({ ...grant, ...input, use: "oauth_access_token" }),
  });
}
