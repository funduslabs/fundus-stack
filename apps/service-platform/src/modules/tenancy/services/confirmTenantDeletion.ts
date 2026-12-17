import { FundusError } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { DeletionConfirmationResult } from "../interfaces/DeletionConfirmationResult.ts";
import { confirmDeletionRow } from "../repositories/confirmDeletionRow.ts";
import { listDeletionConfirmations } from "../repositories/listDeletionConfirmations.ts";
import { lockTenant } from "../repositories/lockTenant.ts";

/**
 * Records in the transaction of the tenant that a service has deleted its
 * data: only while the tenant is being deleted (`409` `conflict`), so nothing
 * can be confirmed ahead of the final deletion.
 */
export async function confirmTenantDeletion(
  transaction: TenantTransaction,
  service: string,
): Promise<DeletionConfirmationResult> {
  const tenant = await lockTenant(transaction);
  if (tenant === undefined) throw new FundusError("not_found", "The tenant does not exist.", { status: 404 });
  if (tenant.status !== "being_deleted") {
    throw new FundusError("conflict", "The tenant is not being deleted.", { status: 409 });
  }
  const recorded = await confirmDeletionRow(transaction, service);
  if (recorded !== undefined) return { kind: "recorded", confirmation: recorded };
  const rows = await listDeletionConfirmations(transaction);
  const earlier = rows.find((row) => row.service === service);
  if (earlier === undefined) throw new Error(`The confirmation of ${service} is missing.`);
  return { kind: "repeated", confirmation: earlier };
}
