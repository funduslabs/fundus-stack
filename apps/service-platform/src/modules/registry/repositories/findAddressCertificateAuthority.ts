import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";
import type { IAddressCertificateAuthorityId } from "../interfaces/IAddressCertificateAuthorityId.ts";
import { registryAddressCertificateAuthority } from "../../../tables/registryAddressCertificateAuthority.ts";

/**
 * Finds the certificate authority of an address of a service in the transaction's tenant; with
 * `isLocked`, locks it until the transaction ends, so a change compares and
 * writes the same version.
 *
 * @param transaction - The transaction of the tenant to look in.
 * @param input - The id of the entry, the service it belongs to and whether to lock it.
 * @returns The certificate authority of an address, or `undefined` when the service has none with this id.
 */
export async function findAddressCertificateAuthority(
  transaction: ITenantTransaction,
  input: IAddressCertificateAuthorityId & { readonly isLocked?: boolean },
): Promise<IAddressCertificateAuthority | undefined> {
  const query = transaction.database
    .select()
    .from(registryAddressCertificateAuthority)
    .where(
      and(
        eq(registryAddressCertificateAuthority.tenantId, transaction.tenantId),
        eq(registryAddressCertificateAuthority.service, input.service),
        eq(registryAddressCertificateAuthority.id, input.addressCertificateAuthorityId),
      ),
    )
    .limit(1);
  const [addressCertificateAuthority] = input.isLocked === true ? await query.for("update") : await query;
  return addressCertificateAuthority;
}
