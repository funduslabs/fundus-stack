import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICreateDemoTenantArgs } from "../interfaces/ICreateDemoTenantArgs.ts";
import { createDemoTenant } from "./createDemoTenant.ts";
import { toDemoTenantResource } from "./toDemoTenantResource.ts";

/**
 * `POST /demo-tenants`: creates a demo to fill with example data (the
 * service that manages the demos).
 *
 * @param context - The request context.
 * @param input - The body of the request and the steps of the other modules.
 * @returns The response, or why the demo could not be created.
 */
export async function createDemoTenantHandler(
  context: IRequestContext,
  input: ICreateDemoTenantArgs,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = await createDemoTenant(context, input);
  if (!tenant.isOk) return tenant;
  return ok(createResourceResult({ status: 201, resource: toDemoTenantResource(tenant.value) }));
}
