import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toApplicationResource } from "../mappers/toApplicationResource.ts";
import { updateApplication } from "../services/updateApplication.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateApplicationRequest } from "../interfaces/UpdateApplicationRequest.ts";

/**
 * `PATCH /organization/applications/{id}`: blocks or unblocks an application.
 */
export async function updateApplicationHandler(
  context: RequestContext,
  input: UpdateApplicationRequest,
): Promise<OperationResult> {
  const application = await updateApplication(context, {
    applicationId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toApplicationResource(context, application) });
}
