import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type OperationResult, type RequestError } from "@fundusstack/server";
import { toUserResource } from "../../../services/toUserResource.ts";
import { createUser } from "./createUser.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { CreateUserRequest } from "../interfaces/CreateUserRequest.ts";

/**
 * `POST /organization/users`: creates an active user with its roles and teams.
 */
export async function createUserHandler(
  context: RequestContext,
  input: CreateUserRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const user = await createUser(context, {
    access: input.access,
    document: input.body,
  });
  if (!user.isOk) return user;
  return ok(createResourceResult({ status: 201, resource: toUserResource(context, user.value) }));
}
