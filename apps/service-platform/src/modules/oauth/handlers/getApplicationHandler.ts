import { createResourceResult, parseFieldsets, type OperationResult } from "@fundusstack/server";
import { toApplicationResource } from "../mappers/toApplicationResource.ts";
import { readApplication } from "../services/readApplication.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetApplicationRequest } from "../interfaces/GetApplicationRequest.ts";

/**
 * `GET /organization/applications/{id}`: one application.
 */
export async function getApplicationHandler(
  context: RequestContext,
  input: GetApplicationRequest,
): Promise<OperationResult> {
  return createResourceResult({
    status: 200,
    resource: toApplicationResource(
      context,
      await readApplication(context, { applicationId: input.path.id }),
    ),
    fieldsets: parseFieldsets(input.query),
  });
}
