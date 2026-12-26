import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  parseFieldsets,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetDemoTenantRequest } from "../interfaces/IGetDemoTenantRequest.ts";
import { readDemoTenant } from "./readDemoTenant.ts";
import { toDemoTenantResource } from "./toDemoTenantResource.ts";

/**
 * `GET /demo-tenants/{id}`: one demo (the service that manages the demos),
 * with the `ETag` of the whole resource for a later `PATCH`.
 *
 * @param context - The request context.
 * @param input - The path and query of the request.
 * @returns The response, or the `404` of every tenant that is no demo.
 */
export async function getDemoTenantHandler(
  context: IRequestContext,
  input: IGetDemoTenantRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = await readDemoTenant(context, { tenantId: input.path.id });
  if (!tenant.isOk) return tenant;
  const resource = toDemoTenantResource(tenant.value);
  return ok(createResourceResult({ status: 200, resource, fieldsets: parseFieldsets(input.query) }));
}
