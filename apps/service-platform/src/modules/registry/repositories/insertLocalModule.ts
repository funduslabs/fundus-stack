import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
import type { INewLocalModule } from "../interfaces/INewLocalModule.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Stores a local module of the transaction's tenant; `undefined` when the
 * user has a local module with this slug.
 */
export async function insertLocalModule(
  transaction: ITenantTransaction,
  input: INewLocalModule,
): Promise<ILocalModule | undefined> {
  const [localModule] = await transaction.database
    .insert(registryLocalModule)
    .values({ tenantId: transaction.tenantId, ...input })
    .onConflictDoNothing()
    .returning();
  return localModule;
}
