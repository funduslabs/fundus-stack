import { and, asc, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Reads the local modules of one user that are switched on, by slug.
 */
export async function listEnabledLocalModuleRows(
  transaction: TenantTransaction,
  input: { readonly userId: string },
): Promise<LocalModule[]> {
  return transaction.database
    .select()
    .from(registryLocalModule)
    .where(
      and(
        eq(registryLocalModule.tenantId, transaction.tenantId),
        eq(registryLocalModule.userId, input.userId),
        eq(registryLocalModule.enabled, true),
      ),
    )
    .orderBy(asc(registryLocalModule.slug));
}
