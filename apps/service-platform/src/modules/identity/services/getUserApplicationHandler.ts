import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  parseInclude,
  type OperationResult,
  type RequestError,
} from "@fundusstack/server";
import { toAuthorizedApplicationResource } from "./toAuthorizedApplicationResource.ts";
import { readUserApplication } from "./readUserApplication.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetUserApplicationRequest } from "../interfaces/GetUserApplicationRequest.ts";

/**
 * `GET /organization/users/{id}/applications/{applicationId}`: one
 * application the user has authorised. `include` is validated and not yet
 * answered.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the application cannot be read.
 */
export async function getUserApplicationHandler(
  context: RequestContext,
  input: GetUserApplicationRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: ["application", "products"] });
  if (!include.isOk) return include;
  const authorized = await readUserApplication(context, {
    userId: input.path.id,
    applicationId: input.path.applicationId,
  });
  if (!authorized.isOk) return authorized;
  return ok(
    createResourceResult({
      status: 200,
      resource: toAuthorizedApplicationResource(context, authorized.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
