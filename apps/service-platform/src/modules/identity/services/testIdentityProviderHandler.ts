import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { assertFeatureBeforeCall } from "../../../services/assertFeatureBeforeCall.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ITestIdentityProviderRequest } from "../interfaces/ITestIdentityProviderRequest.ts";
import { checkIdentityProvider } from "./checkIdentityProvider.ts";
import { readIdentityProvider } from "./readIdentityProvider.ts";
import { toIdentityProviderTestResource } from "./toIdentityProviderTestResource.ts";

/**
 * `POST /identity-providers/{id}/test`: tests an identity provider, active
 * or disabled, the way a sign-in uses it (`checkIdentityProvider`); a
 * failed check is part of the `200`, not an error.
 *
 * @param context - The request.
 * @param input - The validated request.
 * @returns The `200` with every check, or why it was refused.
 */
export async function testIdentityProviderHandler(
  context: IRequestContext,
  input: ITestIdentityProviderRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, {
    permission: "platform.manage_identity_providers",
  });
  if (!permitted.isOk) return permitted;
  const available = await assertFeatureBeforeCall(context, tenant.value.id, "connect_identity_providers");
  if (!available.isOk) return available;
  const provider = await readIdentityProvider(context, { identityProviderId: input.path.id });
  if (!provider.isOk) return provider;
  const checks = await checkIdentityProvider({ tenant: tenant.value, issuer: provider.value.issuer });
  return ok(
    createResourceResult({
      status: 200,
      resource: toIdentityProviderTestResource({ id: provider.value.id, checks }),
    }),
  );
}
