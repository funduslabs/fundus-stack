import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IUpdateIdentityProviderRequest } from "../interfaces/IUpdateIdentityProviderRequest.ts";
import { toIdentityProviderResource } from "./toIdentityProviderResource.ts";
import { updateIdentityProvider } from "./updateIdentityProvider.ts";

/**
 * `PATCH /identity-providers/{id}`: changes, disables or enables an
 * identity provider, or replaces its client secret.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function updateIdentityProviderHandler(
  context: IRequestContext,
  input: IUpdateIdentityProviderRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const provider = await updateIdentityProvider(context, {
    identityProviderId: input.path.id,
    document: input.body,
    ifMatch: input.headers["if-match"],
  });
  if (!provider.isOk) return provider;
  return ok(
    createResourceResult({ status: 200, resource: toIdentityProviderResource(tenant.value, provider.value) }),
  );
}
