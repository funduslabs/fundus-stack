import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { deleteUser } from "../services/deleteUser.ts";

/**
 * `DELETE /organization/users/{id}`: deletes (pseudonymises) a user.
 */
export const deleteUserHandler: OperationHandler<"deleteUser"> = async (context, input) => {
  await deleteUser(context, { userId: input.path.id, ifMatch: input.headers["if-match"] });
  return { status: 204 };
};
