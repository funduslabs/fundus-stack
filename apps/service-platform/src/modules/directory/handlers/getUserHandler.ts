import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toUserResource } from "../mappers/toUserResource.ts";
import { readUser } from "../services/readUser.ts";

/**
 * `GET /organization/users/{id}`: one user. `include` is accepted; teams,
 * roles and permissions follow with the modules that own them.
 */
export const getUserHandler: OperationHandler<"getUser"> = async (context, input) =>
  createResourceResult({
    status: 200,
    resource: toUserResource(context, await readUser(context, { userId: input.path.id })),
    fieldsets: parseFieldsets(input.query),
  });
