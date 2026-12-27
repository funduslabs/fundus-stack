import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateDemoTenantArgs } from "../interfaces/IUpdateDemoTenantArgs.ts";
import { toDemoTenantResource } from "./toDemoTenantResource.ts";
import { updateDemoTenant } from "./updateDemoTenant.ts";

/**
 * `PATCH /demo-tenants/{id}`: changes the status, the end date or the phase
 * of a demo (the service that manages the demos).
 *
 * @param context - The request context.
 * @param input - The path, headers and body of the request and the steps of the other modules.
 * @returns The response, or why the change is refused.
 */
export async function updateDemoTenantHandler(
  context: IRequestContext,
  input: IUpdateDemoTenantArgs,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = await updateDemoTenant(context, input);
  if (!tenant.isOk) return tenant;
  return ok(createResourceResult({ status: 200, resource: toDemoTenantResource(tenant.value) }));
}
