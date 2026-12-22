import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import { findAddressCertificateAuthorityOfOrigin } from "../repositories/findAddressCertificateAuthorityOfOrigin.ts";
import { findEnabledProduct } from "../repositories/findEnabledProduct.ts";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import { findRegisteredProduct } from "./findRegisteredProduct.ts";

/**
 * The certificate authority the gateway trusts for calls of a tenant to an
 * origin: the one registered for exactly this origin in this tenant, by a
 * service of the installation that the tenant enabled. The entry of a
 * service the tenant cannot use does not count, like its gateway routes.
 *
 * @param context - The context with the span.
 * @param input - The tenant and the origin as the URL standard serializes it.
 * @returns The PEM, or `undefined` when the origin has no entry that counts.
 */
export function lookupAddressAuthority(
  context: IDatabaseContext,
  input: { readonly tenantId: string; readonly origin: string },
): Promise<string | undefined> {
  return withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction) => {
      const entry = await findAddressCertificateAuthorityOfOrigin(transaction, input);
      if (entry === undefined || findRegisteredProduct(entry.service) === undefined) return undefined;
      const enabled = await findEnabledProduct(transaction, { product: entry.service });
      return enabled === undefined ? undefined : entry.certificateAuthority;
    },
  });
}
