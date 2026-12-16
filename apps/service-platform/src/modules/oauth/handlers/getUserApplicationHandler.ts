import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { parseInclude } from "../../../http/serverReaders.ts";
import { toAuthorizedApplicationResource } from "../mappers/toAuthorizedApplicationResource.ts";
import { readUserApplication } from "../services/readUserApplication.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetUserApplicationRequest } from "../interfaces/GetUserApplicationRequest.ts";

/**
 * `GET /organization/users/{id}/applications/{applicationId}`: one
 * application the user has authorised. `include` is validated and not yet
 * answered.
 */
export async function getUserApplicationHandler(
  context: RequestContext,
  input: GetUserApplicationRequest,
): Promise<OperationResult> {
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
}
