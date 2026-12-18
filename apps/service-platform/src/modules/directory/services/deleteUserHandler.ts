import { type IResult, ok } from "@fundusstack/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server";
import { deleteUser } from "./deleteUser.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { EraseUserData } from "../interfaces/EraseUserData.ts";
import type { DeleteUserRequest } from "../interfaces/DeleteUserRequest.ts";

/**
 * `DELETE /organization/users/{id}`: deletes (pseudonymises) a user.
 */
export async function deleteUserHandler(
  context: RequestContext,
  input: DeleteUserRequest,
  eraseSignInData: EraseUserData,
): Promise<IResult<IOperationResult, IRequestError>> {
  const done = await deleteUser(context, {
    access: input.access,
    userId: input.path.id,
    ifMatch: input.headers["if-match"],
    eraseSignInData,
  });
  return done.isOk ? ok({ status: 204 }) : done;
}
