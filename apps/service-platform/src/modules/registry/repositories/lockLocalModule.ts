import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
import type { ILocalModuleId } from "../interfaces/ILocalModuleId.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Finds a local module of one user of the transaction's tenant and locks it
 * until the transaction ends, so a change compares and writes the same
 * version. The module of another user is not found.
 */
export async function lockLocalModule(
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
    .limit(1)
    .for("update");
  return localModule;
}
