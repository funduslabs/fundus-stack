import { err, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import { decryptWithKeyRings } from "./decryptWithKeyRings.ts";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import type { IGrantAssociatedDataOfArgs } from "../interfaces/IGrantAssociatedDataOfArgs.ts";
import type { IGrantCall } from "../interfaces/IGrantCall.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";

/**
 * The grant's access or refresh token in plain text, checked against the
 * binding to its owner, issuer and client. A grant without refresh token is
 * `oauth_grant_invalid` for the refresh token.
 *
 * @param context - The client's configuration, including its key rings.
 * @param input - The grant with the target, client, owner and connection row it is bound to.
 * @param use - Which token to decrypt: the access or the refresh token.
 * @returns The token in plain text, or the error of the binding check or the decryption.
 */
export function decryptGrantToken(
  context: IOAuthContext,
  input: IGrantCall,
  use: IGrantAssociatedDataOfArgs["use"],
): IResult<string, IError> {
  const { grant, owner } = input;
  const ciphertext = use === "oauth_refresh_token" ? grant.refreshToken : grant.accessToken;
  if (ciphertext === undefined) {
    return err({
      code: "oauth_grant_invalid",
      detail: "The grant has no refresh token; connect again.",
      cause: { issuer: input.target.issuer },
    });
  }
  const associatedData = grantAssociatedDataOf({
    ...grant,
    owner,
    associatedData: input.associatedData,
    use,
  });
  if (!associatedData.isOk) return associatedData;
  return decryptWithKeyRings(context, { ciphertext, associatedData: associatedData.value });
}
