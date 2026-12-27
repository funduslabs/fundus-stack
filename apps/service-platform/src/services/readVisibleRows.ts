import { checkBulkPermissions } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { filterListRows, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IReadVisibleRowsArgs } from "../interfaces/IReadVisibleRowsArgs.ts";
import { AUTHORIZATION_CONSISTENCY } from "../constants/AUTHORIZATION_CONSISTENCY.ts";
import { countAuthzCheck } from "./countAuthzCheck.ts";
import { subjectOf } from "./subjectOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * Answers a `readListPage` request of a permission-filtered list with the
 * rows the principal may see, by the strategy `lookupListVisibility`
 * chose: with ids, SQL reads only those; with `checked`, SQL reads the
 * tenant's rows in chunks along the keyset cursor and SpiceDB checks each
 * chunk in bulk (`filterListRows`). Both give the same pages.
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The visibility, the permission, the request and the function that reads rows.
 * @returns At most `limit` visible rows, or the error of SpiceDB.
 */
export async function readVisibleRows<TRow extends { readonly id: string }>(
  context: IRequestContext,
  input: IReadVisibleRowsArgs<TRow>,
): Promise<IResult<readonly TRow[], IRequestError>> {
  const { visibility } = input;
  if (visibility.kind === "ids") return ok(await input.readRows(input.request, visibility.ids));
  const subject = subjectOf(context);
  if (subject === undefined) return ok([]);
  return filterListRows({
    request: input.request,
    readRows: (request) => input.readRows(request, undefined),
    isKept: async (rows) => {
      if (rows.length === 0) return ok([]);
      countAuthzCheck("bulk", AUTHORIZATION_CONSISTENCY);
      const checked = await checkBulkPermissions(useSpiceDb(), {
        checks: rows.map((row) => ({
          resource: { type: input.resourceType, id: row.id },
          permission: input.permission,
          subject,
        })),
        consistency: AUTHORIZATION_CONSISTENCY,
      });
      return checked.isOk ? ok(checked.value.allowed) : err(spiceDbFailure(checked.error));
    },
    valueOf: input.valueOf,
  });
}
