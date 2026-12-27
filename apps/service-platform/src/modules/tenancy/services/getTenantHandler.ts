import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toTenantResource } from "./toTenantResource.ts";
import { readTenant } from "./readTenant.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetTenantRequest } from "../interfaces/IGetTenantRequest.ts";

/**
 * `GET /tenants/{id}`: one tenant (operators), with the `ETag` of the whole
 * resource for a later `PATCH`.
 *
 * @param context - The request context.
 * @param input - The path and query of the request.
 * @returns The response, or the `404` of an unknown tenant.
 */
export async function getTenantHandler(
  context: IRequestContext,
  input: IGetTenantRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = await readTenant(context, { tenantId: input.path.id });
  if (!tenant.isOk) return tenant;
  return ok(
    createResourceResult({
      status: 200,
      resource: toTenantResource(tenant.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
