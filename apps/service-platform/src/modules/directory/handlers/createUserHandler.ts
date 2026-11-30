import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toUserResource } from "../mappers/toUserResource.ts";
import { createUser } from "../services/createUser.ts";

/**
 * `POST /organization/users`: creates an active user with its roles and teams.
 */
export const createUserHandler: OperationHandler<"createUser"> = async (context, input) => {
  const user = await createUser(context, { document: input.body });
  return createResourceResult({ status: 201, resource: toUserResource(context, user) });
};
