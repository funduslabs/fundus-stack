import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toUserResource } from "../../../services/toUserResource.ts";
import { createUser } from "./createUser.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateUserRequest } from "../interfaces/ICreateUserRequest.ts";

/**
 * `POST /organization/users`: creates an active user with its roles and teams.
 *
 * @param context - The request, with the caller and its tenant.
 * @param input - The document of the new user and the caller's access.
 * @returns The `201` answer with the user, or why it was not created.
 */
export async function createUserHandler(
  context: IRequestContext,
  input: ICreateUserRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const user = await createUser(context, {
    access: input.access,
    document: input.body,
  });
  if (!user.isOk) return user;
  return ok(createResourceResult({ status: 201, resource: toUserResource(context, user.value) }));
}
