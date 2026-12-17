import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { LocalModuleIdInput } from "../interfaces/LocalModuleIdInput.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Deletes a local module of one user of the transaction's tenant.
 */
export async function deleteLocalModuleRow(
  transaction: TenantTransaction,
  input: LocalModuleIdInput,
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
