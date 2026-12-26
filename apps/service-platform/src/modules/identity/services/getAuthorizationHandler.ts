import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toAuthorizationResource } from "./toAuthorizationResource.ts";
import { readAuthorization } from "./readAuthorization.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetAuthorizationRequest } from "../interfaces/IGetAuthorizationRequest.ts";

/**
 * `GET /auth/authorizations/{id}`: the pending authorization the consent
 * screen asks the user about.
 *
 * @param context - The request.
 * @param input - The validated path and query.
 * @returns The answer, or why it failed.
 */
export async function getAuthorizationHandler(
  context: IRequestContext,
  input: IGetAuthorizationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const view = await readAuthorization(context, { authorizationId: input.path.id });
  if (!view.isOk) return view;
  return ok(
    createResourceResult({
      status: 200,
      resource: toAuthorizationResource(view.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
