import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { deleteUserApplication } from "./deleteUserApplication.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDeleteUserApplicationRequest } from "../interfaces/IDeleteUserApplicationRequest.ts";

/**
 * `DELETE /organization/users/{userId}/authorized-applications/{id}`: revokes
 * the user's authorisation of the application and its tokens.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the authorisation was not revoked.
 */
export async function deleteUserApplicationHandler(
  context: IRequestContext,
  input: IDeleteUserApplicationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const revoked = await deleteUserApplication(context, {
    userId: input.path.userId,
    applicationId: input.path.id,
    ifMatch: input.headers["if-match"],
  });
  if (!revoked.isOk) return revoked;
  return ok({ status: 204 });
}
