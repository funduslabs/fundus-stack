import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ICreateIdentityProviderRequest } from "../interfaces/ICreateIdentityProviderRequest.ts";
import { createIdentityProvider } from "./createIdentityProvider.ts";
import { toIdentityProviderResource } from "./toIdentityProviderResource.ts";

/**
 * `POST /identity-providers`: adds an identity provider; the client secret
 * is stored and never returned.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `201`, or why it was refused.
 */
export async function createIdentityProviderHandler(
  context: IRequestContext,
  input: ICreateIdentityProviderRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const created = await createIdentityProvider(context, input.body.data.attributes);
  if (!created.isOk) return created;
  return ok(
    createResourceResult({ status: 201, resource: toIdentityProviderResource(tenant.value, created.value) }),
  );
}
