import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import { internalError } from "../../../services/internalError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IUpdateIdentityProviderRowArgs } from "../interfaces/IUpdateIdentityProviderRowArgs.ts";
import { identityIdentityProvider } from "../../../tables/identityIdentityProvider.ts";

/**
 * Writes changes to an identity provider of the transaction's tenant and
 * sets `updated_at`. Returns the provider as stored.
 *
 * @param transaction - The transaction of the provider's tenant.
 * @param input - The provider and the columns to set.
 * @returns The stored provider, or `internal` when no row was updated.
 */
export async function updateIdentityProviderRow(
  transaction: ITenantTransaction,
  input: IUpdateIdentityProviderRowArgs,
): Promise<IResult<IIdentityProvider, IRequestError>> {
  const [provider] = await transaction.database
    .update(identityIdentityProvider)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(identityIdentityProvider.tenantId, transaction.tenantId),
        eq(identityIdentityProvider.id, input.identityProviderId),
      ),
    )
    .returning();
  if (provider === undefined) return err(internalError("The identity provider was not updated."));
  return ok(provider);
}
