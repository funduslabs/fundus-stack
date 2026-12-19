import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toUserResource } from "../../../services/toUserResource.ts";
import { updateUser } from "./updateUser.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateUserRequest } from "../interfaces/IUpdateUserRequest.ts";

/**
 * `PATCH /organization/users/{id}`: changes, deactivates or reactivates a user.
 */
export async function updateUserHandler(
  context: IRequestContext,
  input: IUpdateUserRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const user = await updateUser(context, {
    userId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!user.isOk) return user;
  return ok(createResourceResult({ status: 200, resource: toUserResource(context, user.value) }));
}
