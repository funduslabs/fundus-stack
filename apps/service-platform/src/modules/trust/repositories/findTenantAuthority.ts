import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { StoredTenantAuthority } from "../interfaces/StoredTenantAuthority.ts";
import { trustTenantAuthority } from "../tables/trustTenantAuthority.ts";

/** The authority of the transaction's tenant, if it has one yet. */
export async function findTenantAuthority(
  transaction: TenantTransaction,
): Promise<StoredTenantAuthority | undefined> {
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
