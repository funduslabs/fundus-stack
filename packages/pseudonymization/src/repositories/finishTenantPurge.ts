import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkTenantTransaction } from "./checkTenantTransaction.ts";
import type { ITenantWork } from "../interfaces/ITenantWork.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";

/**
 * Last step of a tenant purge, once `purgeTenant` committed: purges the
 * erasure journal, then removes the purge mark, so the tenant starts afresh if it returns. Without a
 * purge mark it is `bad_request`. A rollback after the journal purge keeps
 * the mark, which still fences the tenant; run it again.
 *
 * @param context - The table names and the erasure journal.
 * @param input - The tenant transaction and the tenant being purged.
 * @returns Nothing when the journal is purged and the mark removed, `bad_request` without a purge mark, or the journal's error.
 */
export async function finishTenantPurge(
  context: IPseudonymizerContext,
  input: ITenantWork,
): Promise<IResult<void, IError>> {
  const { sql, tenantId } = input;
  const checked = await checkTenantTransaction(sql, tenantId);
  if (!checked.isOk) return checked;
  const [marked] = await sql.query(
    `select 1 from ${context.names.key} where tenant_id = $1 and purged_at is not null for update`,
    [tenantId],
  );
  if (marked === undefined) {
    return err({ code: "bad_request", detail: "The tenant has no purge to finish; call purgeTenant first." });
  }
  const purged = await context.journal.purge({ tenantId });
  if (!purged.isOk) return purged;
  await sql.query(`delete from ${context.names.key} where tenant_id = $1`, [tenantId]);
  return ok(undefined);
}
