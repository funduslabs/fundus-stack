import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import { internalError } from "../../../services/internalError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAddressCertificateAuthority } from "../../../interfaces/IAddressCertificateAuthority.ts";
import type { IAddressCertificateAuthorityChanges } from "../interfaces/IAddressCertificateAuthorityChanges.ts";
import { registryAddressCertificateAuthority } from "../../../tables/registryAddressCertificateAuthority.ts";
import { useAddressAuthorityRefusals } from "../../../clients/useAddressAuthorityRefusals.ts";

/**
 * Writes changes to the certificate authority of an address of the
 * transaction's tenant and sets `updated_at`; the gateway forgets what it
 * cached. Returns the entry as stored; a row that is gone is `500`
 * `internal`, as the caller locked it before.
 *
 * @param transaction - The transaction of the tenant that owns the entry.
 * @param input - The id of the entry and the columns to set.
 * @returns The entry as stored, or `internal` when its row is gone.
 */
export async function updateAddressCertificateAuthorityRow(
  transaction: ITenantTransaction,
  input: {
    readonly addressCertificateAuthorityId: string;
    readonly changes: IAddressCertificateAuthorityChanges;
  },
): Promise<IResult<IAddressCertificateAuthority, IRequestError>> {
  const [addressCertificateAuthority] = await transaction.database
    .update(registryAddressCertificateAuthority)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(registryAddressCertificateAuthority.tenantId, transaction.tenantId),
        eq(registryAddressCertificateAuthority.id, input.addressCertificateAuthorityId),
      ),
    )
    .returning();
  await useAddressAuthorityRefusals()(transaction.tenantId);
  return addressCertificateAuthority === undefined
    ? err(internalError("The certificate authority of the address was not updated."))
    : ok(addressCertificateAuthority);
}
