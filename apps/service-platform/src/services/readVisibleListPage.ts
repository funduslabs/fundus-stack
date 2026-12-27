import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IListPage, type IRequestError, readListPage } from "@fundusstack/server-sdk/http";
import type { IReadVisibleListPageArgs } from "../interfaces/IReadVisibleListPageArgs.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { countVisibleRows } from "./countVisibleRows.ts";
import { readVisibleRows } from "./readVisibleRows.ts";

/**
 * Reads one page of a permission-filtered list (`readListPage` over
 * `readVisibleRows`) and, when `page[total]` asks for it, how many rows all
 * its pages hold (`countVisibleRows`).
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The query, the sort of the list, the visibility and the function that reads rows.
 * @returns The page, or why it cannot be read.
 */
export async function readVisibleListPage<TRow extends { readonly id: string }>(
  context: IRequestContext,
  input: IReadVisibleListPageArgs<TRow>,
): Promise<IResult<IListPage<TRow>, IRequestError>> {
  const page = await readListPage({
    query: input.query,
    sortable: input.sortable,
    defaultSort: input.defaultSort,
    timestampFields: input.timestampFields,
    readRows: (request) => readVisibleRows(context, { ...input, request }),
    valueOf: input.valueOf,
  });
  if (!page.isOk || input.query["page[total]"] !== "true") return page;
  const total = await countVisibleRows(context, input);
  if (!total.isOk) return total;
  return ok(total.value === undefined ? page.value : { ...page.value, total: total.value });
}
