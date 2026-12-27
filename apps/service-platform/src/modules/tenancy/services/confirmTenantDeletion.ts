import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDeletionConfirmationResult } from "../interfaces/IDeletionConfirmationResult.ts";
import { confirmDeletionRow } from "../repositories/confirmDeletionRow.ts";
import { listDeletionConfirmations } from "../repositories/listDeletionConfirmations.ts";
import { lockTenant } from "../repositories/lockTenant.ts";
import { internalError } from "../../../services/internalError.ts";

/**
 * Records in the transaction of the tenant that a service has deleted its
 * data: only while the tenant is being deleted (`409` `conflict`), so nothing
 * can be confirmed ahead of the final deletion.
 *
 * @param transaction - The transaction of the tenant.
 * @param service - The slug of the confirming service.
 * @returns What the confirmation did, or why it is refused.
 */
export async function confirmTenantDeletion(
  transaction: ITenantTransaction,
  service: string,
): Promise<IResult<IDeletionConfirmationResult, IRequestError>> {
  const tenant = await lockTenant(transaction);
  if (tenant === undefined) return err({ code: "not_found", detail: "The tenant does not exist." });
  if (tenant.status !== "being_deleted") {
    return err({ code: "conflict", detail: "The tenant is not being deleted." });
  }
  const recorded = await confirmDeletionRow(transaction, service);
  if (recorded !== undefined) return ok({ kind: "recorded", confirmation: recorded });
  const rows = await listDeletionConfirmations(transaction);
  const earlier = rows.find((row) => row.service === service);
  if (earlier === undefined) return err(internalError(`The confirmation of ${service} is missing.`));
  return ok({ kind: "repeated", confirmation: earlier });
}
