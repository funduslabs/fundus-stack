import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { toApplicationResource } from "../mappers/toApplicationResource.ts";
import { updateApplication } from "../services/updateApplication.ts";

/**
 * `PATCH /organization/applications/{id}`: blocks or unblocks an application.
 */
export const updateApplicationHandler: OperationHandler<"updateApplication"> = async (context, input) => {
  const application = await updateApplication(context, {
    applicationId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  return createResourceResult({ status: 200, resource: toApplicationResource(context, application) });
};
