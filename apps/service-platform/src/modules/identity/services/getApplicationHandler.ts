import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toApplicationResource } from "./toApplicationResource.ts";
import { readApplication } from "./readApplication.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetApplicationRequest } from "../interfaces/IGetApplicationRequest.ts";

/**
 * `GET /organization/applications/{id}`: one application.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the application cannot be read.
 */
export async function getApplicationHandler(
  context: IRequestContext,
  input: IGetApplicationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const application = await readApplication(context, { applicationId: input.path.id });
  if (!application.isOk) return application;
  return ok(
    createResourceResult({
      status: 200,
      resource: toApplicationResource(context, application.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
