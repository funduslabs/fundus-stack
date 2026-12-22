import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { registryAddressCertificateAuthority } from "../../../tables/registryAddressCertificateAuthority.ts";
import { useAddressAuthorityRefusals } from "../../../clients/useAddressAuthorityRefusals.ts";

/**
 * Deletes the certificate authority of an address of the transaction's tenant;
 * the gateway forgets what it cached.
 *
 * @param transaction - The transaction of the tenant that owns the entry.
 * @param input - The id of the entry to delete.
 */
export async function deleteAddressCertificateAuthorityRow(
  transaction: ITenantTransaction,
  input: { readonly addressCertificateAuthorityId: string },
): Promise<void> {
  await transaction.database
    .delete(registryAddressCertificateAuthority)
    .where(
      and(
        eq(registryAddressCertificateAuthority.tenantId, transaction.tenantId),
        eq(registryAddressCertificateAuthority.id, input.addressCertificateAuthorityId),
      ),
    );
  await useAddressAuthorityRefusals()(transaction.tenantId);
}
