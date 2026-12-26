import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import { findIdentityProvider } from "../repositories/findIdentityProvider.ts";

/**
 * Reads an active identity provider of the tenant for a single sign-on,
 * without a permission: anyone may sign in. A missing or disabled one is
 * `404`.
 *
 * @param context - The request.
 * @param tenant - The tenant of the host.
 * @param identityProviderId - The provider.
 * @returns The provider, or the `404`.
 */
export async function readActiveIdentityProvider(
  context: IRequestContext,
  tenant: ITenant,
  identityProviderId: string,
): Promise<IResult<IIdentityProvider, IRequestError>> {
  return runTenantTransaction(context, {
    tenantId: tenant.id,
    work: async (transaction) => {
      const provider = await findIdentityProvider(transaction, { identityProviderId });
      if (provider?.status !== "active") return err(notFoundError("The identity provider"));
      return ok(provider);
    },
  });
}
