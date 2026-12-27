import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toOrganizationResource } from "./toOrganizationResource.ts";
import { updateOrganization } from "./updateOrganization.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateOrganizationRequest } from "../interfaces/IUpdateOrganizationRequest.ts";

/**
 * `PATCH /organization`: changes name, locale or settings of the organization.
 *
 * @param context - The request context.
 * @param input - The headers and body of the request.
 * @returns The response, or why the change is refused.
 */
export async function updateOrganizationHandler(
  context: IRequestContext,
  input: IUpdateOrganizationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = await updateOrganization(context, {
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!tenant.isOk) return tenant;
  return ok(createResourceResult({ status: 200, resource: toOrganizationResource(tenant.value) }));
}
