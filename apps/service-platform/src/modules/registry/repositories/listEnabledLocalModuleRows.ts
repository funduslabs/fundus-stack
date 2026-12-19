import { and, asc, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Reads the local modules of one user that are switched on, by slug.
 *
 * @param transaction - The transaction of the tenant the user belongs to.
 * @param input - The id of the user whose modules are read.
 * @returns The switched-on local modules, ordered by slug.
 */
export async function listEnabledLocalModuleRows(
  transaction: ITenantTransaction,
  input: { readonly userId: string },
): Promise<ILocalModule[]> {
  return transaction.database
    .select()
    .from(registryLocalModule)
    .where(
      and(
        eq(registryLocalModule.tenantId, transaction.tenantId),
        eq(registryLocalModule.userId, input.userId),
        eq(registryLocalModule.isEnabled, true),
      ),
    )
    .orderBy(asc(registryLocalModule.slug));
}
