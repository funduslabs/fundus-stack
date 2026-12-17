import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import type { NewLocalModule } from "../interfaces/NewLocalModule.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Stores a local module of the transaction's tenant; `undefined` when the
 * user has a local module with this slug.
 */
export async function insertLocalModule(
  transaction: TenantTransaction,
  input: NewLocalModule,
): Promise<LocalModule | undefined> {
  const [localModule] = await transaction.database
    .insert(registryLocalModule)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return localModule;
}
