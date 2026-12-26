import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IOperationResult, type IRequestError, parseFieldsets } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IGetOrganizationLogoRequest } from "../interfaces/IGetOrganizationLogoRequest.ts";
import { findLogo } from "../repositories/findLogo.ts";
import { logoResultOf } from "./logoResultOf.ts";
import { readOrganization } from "./readOrganization.ts";

/**
 * `GET /organization/logo`: the logo of the organization, for its members.
 * Used by the route file `routes/api/platform/v1/organization/logo.get.ts`.
 *
 * @param context - The request context.
 * @param input - The query of the request, which may select sparse fieldsets.
 * @returns `200` with the `logos` resource, or why the caller may not see it.
 */
export async function getOrganizationLogoHandler(
  context: IRequestContext,
  input: IGetOrganizationLogoRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const organization = await readOrganization(context);
  if (!organization.isOk) return organization;
  const tenantId = organization.value.id;
  const logo = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => ok(await findLogo(transaction)),
  });
  if (!logo.isOk) return logo;
  return ok(logoResultOf(tenantId, logo.value, parseFieldsets(input.query)));
}
