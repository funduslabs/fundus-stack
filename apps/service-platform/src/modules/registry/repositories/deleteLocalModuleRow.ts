import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILocalModuleId } from "../interfaces/ILocalModuleId.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Deletes a local module of one user of the transaction's tenant.
 *
 * @param transaction - The transaction of the tenant the user belongs to.
 * @param input - The id of the local module and the user it belongs to.
 */
export async function deleteLocalModuleRow(
  transaction: ITenantTransaction,
  input: ILocalModuleId,
): Promise<void> {
  await transaction.database
    .delete(registryLocalModule)
    .where(
      and(
        eq(registryLocalModule.tenantId, transaction.tenantId),
        eq(registryLocalModule.userId, input.userId),
        eq(registryLocalModule.id, input.localModuleId),
      ),
    );
}
