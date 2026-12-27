import { type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { grantAssociatedDataOf } from "./grantAssociatedDataOf.ts";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import type { IOAuthGrant } from "../interfaces/IOAuthGrant.ts";
import type { IReEncryptGrantArgs } from "../interfaces/IReEncryptGrantArgs.ts";
import { reEncryptWithKeyRings } from "./reEncryptWithKeyRings.ts";

/**
 * Moves a stored grant's tokens to the active key of the client's key
 * ring, with the same binding. The same object comes back when both
 * tokens already are under it, so a migration writes only what changed.
 *
 * @param context - The client's configuration with its key rings.
 * @param input - The stored grant with the target, client, owner and connection row it is bound to.
 * @returns The grant under the active key, or the error of the decryption or encryption.
 */
export function reEncryptGrant(
  context: IOAuthContext,
  input: IReEncryptGrantArgs,
): IResult<IOAuthGrant, IError> {
  const { grant } = input;
  const reEncrypt = (
    ciphertext: string,
    use: "oauth_access_token" | "oauth_refresh_token",
  ): IResult<string, IError> => {
    const associatedData = grantAssociatedDataOf({
      ...grant,
      owner: input.owner,
      associatedData: input.associatedData,
      use,
    });
    if (!associatedData.isOk) return associatedData;
    return reEncryptWithKeyRings(context, ciphertext, associatedData.value);
  };
  const accessToken = reEncrypt(grant.accessToken, "oauth_access_token");
  if (!accessToken.isOk) return accessToken;
  const refreshToken =
    grant.refreshToken === undefined ? ok(undefined) : reEncrypt(grant.refreshToken, "oauth_refresh_token");
  if (!refreshToken.isOk) return refreshToken;
  if (accessToken.value === grant.accessToken && refreshToken.value === grant.refreshToken) return ok(grant);
  return ok({
    ...grant,
    accessToken: accessToken.value,
    ...(refreshToken.value === undefined ? {} : { refreshToken: refreshToken.value }),
  });
}
