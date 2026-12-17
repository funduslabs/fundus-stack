import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toTenantResource } from "../mappers/toTenantResource.ts";
import { createTenant } from "../services/createTenant.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateTenantRequest } from "../interfaces/CreateTenantRequest.ts";

/**
 * `POST /tenants`: creates a tenant and invites its owner (operators).
 */
export async function createTenantHandler(
  context: RequestContext,
  input: CreateTenantRequest,
): Promise<OperationResult> {
  const tenant = await createTenant(context, {
    ...input.body.data.attributes,
    directory: input.directory,
    access: input.access,
    registry: input.registry,
  });
  return createResourceResult({ status: 201, resource: toTenantResource(tenant) });
}
