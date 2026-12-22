import { and, eq } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";
import type { IAddressCertificateAuthorityListQuery } from "../interfaces/IAddressCertificateAuthorityListQuery.ts";
import { registryAddressCertificateAuthority } from "../../../tables/registryAddressCertificateAuthority.ts";
import { addressCertificateAuthoritySortColumns } from "./addressCertificateAuthoritySortColumns.ts";

/**
 * Reads the certificate authorities of addresses of a service in the transaction's tenant, in the
 * sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The service, sort order, cursor and page size.
 * @returns At most `limit` certificate authorities of addresses.
 */
export async function listAddressCertificateAuthorityRows(
  transaction: ITenantTransaction,
  input: IAddressCertificateAuthorityListQuery,
): Promise<IAddressCertificateAuthority[]> {
  const { after, orderBy } = sortConditionsOf(input, addressCertificateAuthoritySortColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(registryAddressCertificateAuthority)
    .where(
      and(
        eq(registryAddressCertificateAuthority.tenantId, transaction.tenantId),
        eq(registryAddressCertificateAuthority.service, input.service),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}
