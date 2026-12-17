import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import type { LocalModuleChangesInput } from "../interfaces/LocalModuleChangesInput.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Writes changes to a local module of one user of the transaction's tenant
 * and sets `updated_at`. Returns the module as stored.
 */
export async function updateLocalModuleRow(
  transaction: TenantTransaction,
  input: LocalModuleChangesInput,
): Promise<LocalModule> {
  const [localModule] = await transaction.database
    .update(registryLocalModule)
    .set({ ...input.changes, updatedAt: new Date() })
    .where(
      and(
        eq(registryLocalModule.tenantId, transaction.tenantId),
        eq(registryLocalModule.userId, input.userId),
        eq(registryLocalModule.id, input.localModuleId),
      ),
    )
    .returning();
  if (localModule === undefined) throw new Error("The local module was not updated.");
  return localModule;
}
