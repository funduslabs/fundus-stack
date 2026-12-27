import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import { deleteUser } from "./deleteUser.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IEraseUserData } from "../interfaces/IEraseUserData.ts";
import type { IDeleteUserRequest } from "../interfaces/IDeleteUserRequest.ts";

/**
 * `DELETE /organization/users/{id}`: deletes (pseudonymises) a user.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The id of the user, its expected version (`If-Match`) and the caller's access.
 * @param eraseSignInData - Erases the user's sign-in data, which another module keeps, in the deletion's transaction.
 * @returns The `204` answer, or why the user was not deleted.
 */
export async function deleteUserHandler(
  context: IRequestContext,
  input: IDeleteUserRequest,
  eraseSignInData: IEraseUserData,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteUser(context, {
    access: input.access,
    userId: input.path.id,
    ifMatch: input.headers["if-match"],
    eraseSignInData,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
