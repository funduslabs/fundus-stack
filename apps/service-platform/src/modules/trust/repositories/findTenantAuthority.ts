import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IStoredTenantAuthority } from "../interfaces/IStoredTenantAuthority.ts";
import { trustTenantAuthority } from "../tables/trustTenantAuthority.ts";

/**
 * The authority of the transaction's tenant, if it has one yet.
 *
 * @param transaction - The transaction of the tenant whose authority is read.
 * @returns The certificate and encrypted private key, or `undefined` before the first use.
 */
export async function findTenantAuthority(
  transaction: ITenantTransaction,
): Promise<IStoredTenantAuthority | undefined> {
  const [row] = await transaction.database
    .select({
      tenantId: trustTenantAuthority.tenantId,
      certificate: trustTenantAuthority.certificate,
      privateKey: trustTenantAuthority.privateKey,
    })
    .from(trustTenantAuthority)
    .where(
      and(eq(trustTenantAuthority.tenantId, transaction.tenantId), eq(trustTenantAuthority.generation, 1)),
    )
    .limit(1);
  return row;
}
