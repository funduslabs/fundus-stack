import type { OperationResult } from "@fundusstack/server";
import { deleteUser } from "../services/deleteUser.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { DeleteUserRequest } from "../interfaces/DeleteUserRequest.ts";

/**
 * `DELETE /organization/users/{id}`: deletes (pseudonymises) a user.
 */
export async function deleteUserHandler(
  context: RequestContext,
  input: DeleteUserRequest,
): Promise<OperationResult> {
  await deleteUser(context, { userId: input.path.id, ifMatch: input.headers["if-match"] });
  return { status: 204 };
}
