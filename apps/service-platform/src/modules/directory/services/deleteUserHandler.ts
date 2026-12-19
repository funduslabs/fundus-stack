import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { deleteUser } from "./deleteUser.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IEraseUserData } from "../interfaces/IEraseUserData.ts";
import type { IDeleteUserRequest } from "../interfaces/IDeleteUserRequest.ts";

/**
 * `DELETE /organization/users/{id}`: deletes (pseudonymises) a user.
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
