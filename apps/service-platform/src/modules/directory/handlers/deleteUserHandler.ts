import type { OperationResult } from "@fundusstack/server";
import { deleteUser } from "../services/deleteUser.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { EraseUserData } from "../interfaces/EraseUserData.ts";
import type { DeleteUserRequest } from "../interfaces/DeleteUserRequest.ts";

/**
 * `DELETE /organization/users/{id}`: deletes (pseudonymises) a user.
 */
export async function deleteUserHandler(
  context: RequestContext,
  input: DeleteUserRequest,
  eraseSignInData: EraseUserData,
): Promise<OperationResult> {
  await deleteUser(context, {
    access: input.access,
    userId: input.path.id,
    ifMatch: input.headers["if-match"],
    eraseSignInData,
  });
  return { status: 204 };
}
