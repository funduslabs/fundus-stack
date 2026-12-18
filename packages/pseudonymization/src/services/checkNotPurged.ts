import { err, type IError, type IResult, ok } from "@fundusstack/core";

/** Throws `tenant_purged` (409) while a tenant purge has not finished. */
export function checkNotPurged(
  row: Readonly<Record<string, unknown>> | undefined,
): IResult<void, IError<"tenant_purged">> {
  if (row?.["purged_at"] === null || row?.["purged_at"] === undefined) return ok(undefined);
  return err({ code: "tenant_purged", detail: "The tenant's pseudonymization data is being purged." });
}
