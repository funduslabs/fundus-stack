import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import type { IAccessTokenOfArgs } from "../interfaces/IAccessTokenOfArgs.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import { decryptWithKeyRings } from "./decryptWithKeyRings.ts";

/**
 * The plain access token of a stored grant, for the `Authorization`
 * header of a call to the target. Never log or store it.
 *
 * @param context - The client's configuration, including its key ring.
 * @param input - The stored grant with the target, client, owner and connection row it is bound to.
 * @returns The access token, or the error of a failed binding check or decryption.
 */
export function accessTokenOf(context: IOAuthContext, input: IAccessTokenOfArgs): IResult<string, IError> {
  const { grant } = input;
  const associatedData = grantAssociatedDataOf({ ...grant, ...input, use: "oauth_access_token" });
  if (!associatedData.isOk) return associatedData;
  return decryptWithKeyRings(context, {
    ciphertext: grant.accessToken,
    associatedData: associatedData.value,
  });
}
