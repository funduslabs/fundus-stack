import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { and, eq } from "drizzle-orm";
import { internalError } from "../../../services/internalError.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { LocalModule } from "../interfaces/LocalModule.ts";
import type { LocalModuleChangesInput } from "../interfaces/LocalModuleChangesInput.ts";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * Writes changes to a local module of one user of the transaction's tenant
 * and sets `updated_at`. Returns the module as stored; a row that is
 * gone is `500` `internal`, as the caller locked it before.
 */
export async function updateLocalModuleRow(
  transaction: TenantTransaction,
  input: LocalModuleChangesInput,
): Promise<IResult<LocalModule, IRequestError>> {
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
