import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
import type { ILocalModuleId } from "../interfaces/ILocalModuleId.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Finds a local module of one user of the transaction's tenant. The module
 * of another user is not found.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The id of the local module and the user it must belong to.
 * @returns The module, or `undefined` when the user has none with this id.
 */
export async function findLocalModule(
  transaction: ITenantTransaction,
  input: ILocalModuleId,
): Promise<ILocalModule | undefined> {
  const [localModule] = await transaction.database
    .select()
    .from(registryLocalModule)
    .where(
      and(
        eq(registryLocalModule.tenantId, transaction.tenantId),
        eq(registryLocalModule.userId, input.userId),
        eq(registryLocalModule.id, input.localModuleId),
      ),
    )
    .limit(1);
  return localModule;
}
