import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toTenantResource } from "./toTenantResource.ts";
import { createTenant } from "./createTenant.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateTenantRequest } from "../interfaces/ICreateTenantRequest.ts";

/**
 * `POST /tenants`: creates a tenant and invites its owner (operators).
 *
 * @param context - The request context.
 * @param input - The body of the request and the steps of the other modules.
 * @returns The response, or why the tenant could not be created.
 */
export async function createTenantHandler(
  context: IRequestContext,
  input: ICreateTenantRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = await createTenant(context, {
    ...input.body.data.attributes,
    directory: input.directory,
    access: input.access,
    registry: input.registry,
  });
  if (!tenant.isOk) return tenant;
  return ok(createResourceResult({ status: 201, resource: toTenantResource(tenant.value) }));
}
