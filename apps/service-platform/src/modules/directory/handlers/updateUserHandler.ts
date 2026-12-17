import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toUserResource } from "../../../services/toUserResource.ts";
import { updateUser } from "../services/updateUser.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateUserRequest } from "../interfaces/UpdateUserRequest.ts";

/**
 * `PATCH /organization/users/{id}`: changes, deactivates or reactivates a user.
 */
export async function updateUserHandler(
  context: RequestContext,
  input: UpdateUserRequest,
): Promise<OperationResult> {
  const user = await updateUser(context, {
    userId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toUserResource(context, user) });
}
