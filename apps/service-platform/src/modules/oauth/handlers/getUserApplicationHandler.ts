import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { parseInclude } from "../../../http/jsonApi/parseInclude.ts";
import { toAuthorizedApplicationResource } from "../mappers/toAuthorizedApplicationResource.ts";
import { readUserApplication } from "../services/readUserApplication.ts";

/**
 * `GET /organization/users/{id}/applications/{applicationId}`: one
 * application the user has authorised. `include` is validated and not yet
 * answered.
 */
export const getUserApplicationHandler: OperationHandler<"getUserApplication"> = async (context, input) => {
  parseInclude({ value: input.query.include, allowed: ["application", "products"] });
  const authorized = await readUserApplication(context, {
    userId: input.path.id,
    applicationId: input.path.applicationId,
  });
  return createResourceResult({
    status: 200,
    resource: toAuthorizedApplicationResource(context, authorized),
    fieldsets: parseFieldsets(input.query),
  });
};
