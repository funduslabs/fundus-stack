import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toUserResource } from "../../../services/toUserResource.ts";
import { createUser } from "../services/createUser.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateUserRequest } from "../interfaces/CreateUserRequest.ts";

/**
 * `POST /organization/users`: creates an active user with its roles and teams.
 */
export async function createUserHandler(
  context: RequestContext,
  input: CreateUserRequest,
): Promise<OperationResult> {
  const user = await createUser(context, {
    access: input.access,
    document: input.body,
  });
  return createResourceResult({ status: 201, resource: toUserResource(context, user) });
}
