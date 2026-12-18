import { type IError, type IResult, ok } from "@fundusstack/core";
import type { IKeyVersions } from "../interfaces/IKeyVersions.ts";
import type { IPseudonymSql } from "../interfaces/IPseudonymSql.ts";
import type { IPseudonymizerContext } from "../interfaces/IPseudonymizerContext.ts";
import { checkNotPurged } from "../services/checkNotPurged.ts";
import { keyVersionsOf } from "../services/keyVersionsOf.ts";

/**
 * The tenant's active key versions, read `FOR SHARE` so a rotation cannot
 * start until the transaction ends (ADR 0013 §6). A tenant without a row
 * gets one with the initial version. A purged tenant is `tenant_purged`.
 */
export async function activeKeyVersions(
  context: IPseudonymizerContext,
  sql: IPseudonymSql,
  tenantId: string,
): Promise<IResult<IKeyVersions, IError<"tenant_purged">>> {
  const select = `select current_version, previous_version, purged_at from ${context.names.key}
    where tenant_id = $1 for share`;
  let [row] = await sql.query(select, [tenantId]);
  if (row === undefined) {
    await sql.query(
      `insert into ${context.names.key} (tenant_id, current_version) values ($1, $2) on conflict do nothing`,
      [tenantId, context.initialKeyVersion],
    );
    [row] = await sql.query(select, [tenantId]);
  }
  const notPurged = checkNotPurged(row);
  return notPurged.isOk ? ok(keyVersionsOf(row)) : notPurged;
}
