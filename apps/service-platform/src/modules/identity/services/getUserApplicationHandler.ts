import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  parseInclude,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toAuthorizedApplicationResource } from "./toAuthorizedApplicationResource.ts";
import { readUserApplication } from "./readUserApplication.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetUserApplicationRequest } from "../interfaces/IGetUserApplicationRequest.ts";

/**
 * `GET /organization/users/{userId}/authorized-applications/{id}`: one
 * application the user has authorised. `include` is validated and not yet
 * answered.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the application cannot be read.
 */
export async function getUserApplicationHandler(
  context: IRequestContext,
  input: IGetUserApplicationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const include = parseInclude({ value: input.query.include, allowed: ["application", "products"] });
  if (!include.isOk) return include;
  const authorized = await readUserApplication(context, {
    userId: input.path.userId,
    applicationId: input.path.id,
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
