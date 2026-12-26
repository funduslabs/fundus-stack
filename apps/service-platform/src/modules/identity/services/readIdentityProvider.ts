import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IIdentityProviderId } from "../interfaces/IIdentityProviderId.ts";
import { findIdentityProvider } from "../repositories/findIdentityProvider.ts";

/**
 * Reads one identity provider of the organization; needs
 * `platform.manage_identity_providers` (`403`); a missing one, also one of
 * another organization, is `404`.
 *
 * @param context - The request.
 * @param input - The provider.
 * @returns The provider, or why it was refused.
 */
export async function readIdentityProvider(
  context: IRequestContext,
  input: IIdentityProviderId,
): Promise<IResult<IIdentityProvider, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, {
    permission: "platform.manage_identity_providers",
  });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const provider = await findIdentityProvider(transaction, input);
      return provider === undefined ? err(notFoundError("The identity provider")) : ok(provider);
    },
  });
}
