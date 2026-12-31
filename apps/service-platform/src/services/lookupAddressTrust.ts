import type { IAddressTrust } from "../interfaces/IAddressTrust.ts";
import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import { findAddressCertificateAuthorityOfOrigin } from "../repositories/findAddressCertificateAuthorityOfOrigin.ts";
import { findEnabledProduct } from "../repositories/findEnabledProduct.ts";
import { withTenantTransaction } from "../repositories/withTenantTransaction.ts";
import { findRegisteredProduct } from "./findRegisteredProduct.ts";

/**
 * What the proxy may do at an origin for a tenant, as a service of the
 * installation registered it for exactly this origin in this tenant: the
 * certificate authority to trust, or that the origin is blocked. The entry
 * of a service the tenant cannot use, because its product is disabled,
 * counts as blocked: what the service registered may still run there.
 *
 * @param context - The context with the span.
 * @param input - The tenant and the origin as the URL standard serializes it.
 * @returns The authority, `null` for the public ones and without an entry, or that the origin is blocked.
 */
export function lookupAddressTrust(
  context: IDatabaseContext,
  input: { readonly tenantId: string; readonly origin: string },
): Promise<IAddressTrust> {
  return withTenantTransaction(context, {
    tenantId: input.tenantId,
    work: async (transaction) => {
      const entry = await findAddressCertificateAuthorityOfOrigin(transaction, input);
      if (entry === undefined) return { isBlocked: false, certificateAuthority: null };
      if (entry.isBlocked || findRegisteredProduct(entry.service) === undefined) return { isBlocked: true };
      const enabled = await findEnabledProduct(transaction, { product: entry.service });
      if (enabled === undefined) return { isBlocked: true };
      return { isBlocked: false, certificateAuthority: entry.certificateAuthority };
    },
  });
}
