import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toUserResource } from "../mappers/toUserResource.ts";
import { updateUser } from "../services/updateUser.ts";

/**
 * `PATCH /organization/users/{id}`: changes, deactivates or reactivates a user.
 */
export const updateUserHandler: OperationHandler<"updateUser"> = async (context, input) => {
  const user = await updateUser(context, {
    userId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toUserResource(context, user) });
};
