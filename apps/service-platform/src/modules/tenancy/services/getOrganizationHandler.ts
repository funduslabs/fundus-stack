import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetOrganizationRequest } from "../interfaces/IGetOrganizationRequest.ts";
import { toOrganizationResource } from "./toOrganizationResource.ts";
import { readOrganization } from "./readOrganization.ts";

/**
 * `GET /organization`: the organization of the host, for its members. Used
 * by the route file `routes/api/platform/v1/organization.get.ts`.
 *
 * @param context - The request context.
 * @param input - The query of the request.
 * @returns The response, or why the caller may not see the organization.
 */
export async function getOrganizationHandler(
  context: IRequestContext,
  input: IGetOrganizationRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const organization = await readOrganization(context);
  if (!organization.isOk) return organization;
  return ok(
    createResourceResult({
      status: 200,
      resource: toOrganizationResource(organization.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
