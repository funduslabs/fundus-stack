import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IApplyTenantChangesArgs } from "../interfaces/IApplyTenantChangesArgs.ts";
import { updateTenantRow } from "../repositories/updateTenantRow.ts";
import { assertStatusChange } from "./assertStatusChange.ts";
import { deletionChangesOf } from "./deletionChangesOf.ts";
import { demoAttributesOf } from "./demoAttributesOf.ts";
import { startTenantPurge } from "./startTenantPurge.ts";
import { viewOfTenant } from "./viewOfTenant.ts";

/**
 * Applies the changes of an operator, or of the service that manages the
 * demos, to the locked tenant of the transaction: refuses what the status of
 * the tenant does not allow (`assertStatusChange`), writes the row and emits
 * `platform.tenant.updated` with the changed attributes and the tenant's
 * current `name`, `host`, `status` and demo mark, and its new `phase` when
 * that changed. `being_deleted` also starts the final deletion
 * (`platform.tenant.purge_due`).
 *
 * @param transaction - The transaction of the tenant, which holds its lock.
 * @param input - The tenant, its changes and who makes them.
 * @returns The tenant as its resource shows it now, or why the change is refused.
 */
export async function applyTenantChanges(
  transaction: ITenantTransaction,
  input: IApplyTenantChangesArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const { actor, current, changes, columns = {} } = input;
  const possible = assertStatusChange(current, changes);
  if (!possible.isOk) return possible;
  const updated = await updateTenantRow(transaction, {
    tenantId: current.id,
    changes: { ...changes, ...columns, ...deletionChangesOf(current, changes) },
  });
  if (!updated.isOk) return updated;
  const { id: tenantId, name, host, status, phase } = updated.value;
  await emitEvent(transaction, {
    type: "platform.tenant.updated",
    actor,
    data: {
      tenantId,
      changed: Object.keys(changes),
      name,
      host,
      status,
      ...demoAttributesOf(updated.value),
      ...(changes.phase === undefined ? {} : { phase }),
    },
  });
  if (changes.status !== "being_deleted") return updated;
  await startTenantPurge(transaction, { actor });
  return ok(await viewOfTenant(transaction, updated.value));
}
