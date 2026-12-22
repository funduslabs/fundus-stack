import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IAddressCertificateAuthority } from "../interfaces/IAddressCertificateAuthority.ts";
import { registryAddressCertificateAuthority } from "../tables/registryAddressCertificateAuthority.ts";

/**
 * Finds the certificate authority registered for exactly this origin in the
 * transaction's tenant.
 *
 * @param transaction - The tenant transaction the registry is read in.
 * @param input - The origin as the URL standard serializes it.
 * @returns The entry, or `undefined` when no service registered one for the origin.
 */
export async function findAddressCertificateAuthorityOfOrigin(
  transaction: ITenantTransaction,
  input: { readonly origin: string },
): Promise<IAddressCertificateAuthority | undefined> {
  const [entry] = await transaction.database
    .select()
    .from(registryAddressCertificateAuthority)
    .where(
      and(
        eq(registryAddressCertificateAuthority.tenantId, transaction.tenantId),
        eq(registryAddressCertificateAuthority.origin, input.origin),
      ),
    )
    .limit(1);
  return entry;
}
