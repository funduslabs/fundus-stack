import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { registryAddressCertificateAuthority } from "../tables/registryAddressCertificateAuthority.ts";
import { useAddressAuthorityRefusals } from "../clients/useAddressAuthorityRefusals.ts";

/**
 * Deletes the certificate authority of every address a service registered in
 * the transaction's tenant; the gateway forgets what it cached.
 *
 * @param transaction - The tenant transaction the entries are deleted in.
 * @param input - The name of the service whose entries go.
 */
export async function deleteAddressCertificateAuthoritiesOfService(
  transaction: ITenantTransaction,
  input: { readonly service: string },
): Promise<void> {
  await transaction.database
    .delete(registryAddressCertificateAuthority)
    .where(
      and(
        eq(registryAddressCertificateAuthority.tenantId, transaction.tenantId),
        eq(registryAddressCertificateAuthority.service, input.service),
      ),
    );
  await useAddressAuthorityRefusals()(transaction.tenantId);
}
