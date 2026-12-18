import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toApplicationResource } from "./toApplicationResource.ts";
import { updateApplication } from "./updateApplication.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateApplicationRequest } from "../interfaces/UpdateApplicationRequest.ts";

/**
 * `PATCH /organization/applications/{id}`: blocks or unblocks an application.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the application was not changed.
 */
export async function updateApplicationHandler(
  context: RequestContext,
  input: UpdateApplicationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const application = await updateApplication(context, {
    applicationId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!application.isOk) return application;
  return ok(
    createResourceResult({ status: 200, resource: toApplicationResource(context, application.value) }),
  );
}
