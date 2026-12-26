import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteIdentityProviderRequest } from "../interfaces/IDeleteIdentityProviderRequest.ts";
import { deleteIdentityProvider } from "./deleteIdentityProvider.ts";

/**
 * `DELETE /identity-providers/{id}`: deletes an identity provider.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `204`, or why it was refused.
 */
export async function deleteIdentityProviderHandler(
  context: IRequestContext,
  input: IDeleteIdentityProviderRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const deleted = await deleteIdentityProvider(context, {
    identityProviderId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  return deleted.isOk ? ok({ status: 204 }) : deleted;
}
