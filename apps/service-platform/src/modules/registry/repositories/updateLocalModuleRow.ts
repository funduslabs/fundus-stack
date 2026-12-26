import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { and, eq } from "drizzle-orm";
import { internalError } from "../../../services/internalError.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILocalModule } from "../interfaces/ILocalModule.ts";
import type { IUpdateLocalModuleRowArgs } from "../interfaces/IUpdateLocalModuleRowArgs.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Writes changes to a local module of one user of the transaction's tenant
 * and sets `updated_at`. Returns the module as stored; a row that is
 * gone is `500` `internal`, as the caller locked it before.
 *
 * @param transaction - The transaction of the tenant the user belongs to.
 * @param input - The id of the local module, its user and the columns to set.
 * @returns The module as stored, or `internal` when its row is gone.
 */
export async function updateLocalModuleRow(
  transaction: ITenantTransaction,
  input: IUpdateLocalModuleRowArgs,
): Promise<IResult<ILocalModule, IRequestError>> {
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
  return localModule === undefined
    ? err(internalError("The local module was not updated."))
    : ok(localModule);
}
