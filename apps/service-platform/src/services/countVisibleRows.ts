import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ICountVisibleRowsArgs } from "../interfaces/ICountVisibleRowsArgs.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { readVisibleRows } from "./readVisibleRows.ts";

/** How many rows one read counts: the largest chunk SpiceDB checks in bulk. */
const CHUNK_SIZE = 1000;

/** The most reads of one count, so that no count is unbounded. */
const MAX_CHUNKS = 10;

/**
 * Counts the rows of a permission-filtered list that match its filters and
 * that the principal may see, read like its pages (`readVisibleRows`), so
 * the total never tells of rows the list leaves out.
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The visibility, the permission and the function that reads rows.
 * @returns The number of rows, `undefined` from 10,000 on, or the error of SpiceDB.
 */
export async function countVisibleRows<TRow extends { readonly id: string }>(
  context: IRequestContext,
  input: ICountVisibleRowsArgs<TRow>,
): Promise<IResult<number | undefined, IRequestError>> {
  let total = 0;
  let cursor: readonly string[] | undefined;
  for (let chunk = 0; chunk < MAX_CHUNKS; chunk += 1) {
    const rows = await readVisibleRows(context, {
      ...input,
      request: {
        sort: [{ field: "id", direction: "ascending" }],
        ...(cursor === undefined ? {} : { cursor }),
        limit: CHUNK_SIZE,
      },
    });
    if (!rows.isOk) return rows;
    total += rows.value.length;
    const last = rows.value.at(-1);
    if (rows.value.length < CHUNK_SIZE || last === undefined) return ok(total);
    cursor = [last.id];
  }
  return ok(undefined);
}
