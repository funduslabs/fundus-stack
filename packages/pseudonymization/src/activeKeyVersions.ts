import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { KeyVersions } from "./interfaces/KeyVersions.ts";
import type { PseudonymSql } from "./interfaces/PseudonymSql.ts";
import type { PseudonymizerContext } from "./PseudonymizerContext.ts";

/**
 * The tenant's active key versions, read `FOR SHARE` so a rotation cannot
 * start until the transaction ends (ADR 0013 §6). A tenant without a row
 * gets one with the initial version. A purged tenant is `tenant_purged`.
 */
export async function activeKeyVersions(
  context: PseudonymizerContext,
  sql: PseudonymSql,
  tenantId: string,
): Promise<IResult<KeyVersions, IError<"tenant_purged">>> {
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

/** A key versions row as `KeyVersions`. */
export function keyVersionsOf(row: Readonly<Record<string, unknown>> | undefined): KeyVersions {
  const current = Number(row?.["current_version"]);
  const previous = row?.["previous_version"];
  return previous === null || previous === undefined ? { current } : { current, previous: Number(previous) };
}

/** Throws `tenant_purged` (409) while a tenant purge has not finished. */
export function checkNotPurged(
  row: Readonly<Record<string, unknown>> | undefined,
): IResult<void, IError<"tenant_purged">> {
  if (row?.["purged_at"] === null || row?.["purged_at"] === undefined) return ok(undefined);
  return err({ code: "tenant_purged", detail: "The tenant's pseudonymization data is being purged." });
}
