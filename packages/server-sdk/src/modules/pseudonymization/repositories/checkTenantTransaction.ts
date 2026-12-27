import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IPseudonymSql } from "../interfaces/IPseudonymSql.ts";

/**
 * Throws `bad_request` for a blank tenant id and `internal` unless `sql` is a
 * transaction of that tenant (`app.tenant_id`). Row-level security would
 * silently filter the product's statements, while the key store and the
 * erasure journal act on the tenant they are given.
 *
 * @param sql - The transaction to check.
 * @param tenantId - The tenant the transaction must belong to.
 * @returns Nothing when `sql` is a transaction of the tenant, else `bad_request` or `internal`.
 */
export async function checkTenantTransaction(
  sql: IPseudonymSql,
  tenantId: string,
): Promise<IResult<void, IError<"bad_request" | "internal">>> {
  if (typeof tenantId !== "string" || tenantId.trim() === "") {
    return err({ code: "bad_request", detail: "A tenant id is required." });
  }
  const [row] = await sql.query("select current_setting('app.tenant_id', true) as tenant_id", []);
  if (row?.["tenant_id"] === tenantId) return ok(undefined);
  return err({
    code: "internal",
    detail: "The transaction does not belong to the tenant of the call (app.tenant_id).",
  });
}
