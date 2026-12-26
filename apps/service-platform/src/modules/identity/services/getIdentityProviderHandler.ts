import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IGetIdentityProviderRequest } from "../interfaces/IGetIdentityProviderRequest.ts";
import { readIdentityProvider } from "./readIdentityProvider.ts";
import { toIdentityProviderResource } from "./toIdentityProviderResource.ts";

/**
 * `GET /identity-providers/{id}`: one identity provider, without its client secret.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200`, or why it was refused.
 */
export async function getIdentityProviderHandler(
  context: IRequestContext,
  input: IGetIdentityProviderRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const provider = await readIdentityProvider(context, { identityProviderId: input.path.id });
  if (!provider.isOk) return provider;
  return ok(
    createResourceResult({
      status: 200,
      resource: toIdentityProviderResource(tenant.value, provider.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
