import { type IResult, ok } from "@fundusstack/core";
import {
  createResourceResult,
  parseFieldsets,
  type OperationResult,
  type RequestError,
} from "@fundusstack/server";
import { toAuthorizationResource } from "./toAuthorizationResource.ts";
import { readAuthorization } from "./readAuthorization.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetAuthorizationRequest } from "../interfaces/GetAuthorizationRequest.ts";

/**
 * `GET /auth/authorizations/{id}`: the pending authorization the consent
 * screen asks the user about.
 *
 * @param context - The request.
 * @param input - The validated path and query.
 * @returns The answer, or why it failed.
 */
export async function getAuthorizationHandler(
  context: RequestContext,
  input: GetAuthorizationRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const view = await readAuthorization(context, { authorizationId: input.path.id });
  if (!view.isOk) return view;
  return ok(
    createResourceResult({
      status: 200,
      resource: toAuthorizationResource(context, view.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
