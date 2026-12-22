import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";
import type { INewAddressCertificateAuthority } from "../interfaces/INewAddressCertificateAuthority.ts";
import { registryAddressCertificateAuthority } from "../../../tables/registryAddressCertificateAuthority.ts";
import { useAddressAuthorityRefusals } from "../../../clients/useAddressAuthorityRefusals.ts";

/**
 * Stores the certificate authority of an address of the transaction's tenant;
 * `undefined` when the origin has one there, whichever service registered it.
 *
 * @param transaction - The transaction of the tenant the entry is stored for.
 * @param input - The columns of the new entry.
 * @returns The stored entry, or `undefined` when the origin has one.
 */
export async function insertAddressCertificateAuthority(
  transaction: ITenantTransaction,
  input: INewAddressCertificateAuthority,
): Promise<IAddressCertificateAuthority | undefined> {
  const [addressCertificateAuthority] = await transaction.database
    .insert(registryAddressCertificateAuthority)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  if (addressCertificateAuthority !== undefined) await useAddressAuthorityRefusals()(transaction.tenantId);
  return addressCertificateAuthority;
}
