import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFilterListRowsArgs } from "../interfaces/IFilterListRowsArgs.ts";

/** Most rows one chunk reads when the caller sets no `maxChunkSize`. */
const DEFAULT_MAX_CHUNK_SIZE = 1000;

/**
 * Answers a `readListPage` request with the rows a check keeps, for lists
 * whose visible rows cannot be named up front (a tenant-filtered page plus
 * a bulk permission check): reads chunks along the keyset cursor, each
 * after the last row read, checks them and stops once `limit` rows are kept
 * or no rows are left. The first chunk has `limit` rows; each further one
 * twice as many, up to `maxChunkSize`, so a list the check thins out takes
 * few reads. Rows left out are skipped on every page the same way, so the
 * pages stay complete and stable.
 *
 * @param input - The request, the function that reads rows, the check, the cursor values of a row and the largest chunk.
 * @returns At most `limit` kept rows in reading order, or the error of the check.
 */
export async function filterListRows<TRow, TError>(
  input: IFilterListRowsArgs<TRow, TError>,
): Promise<IResult<TRow[], TError>> {
  const { request } = input;
  const kept: TRow[] = [];
  const maxChunkSize = Math.max(request.limit, input.maxChunkSize ?? DEFAULT_MAX_CHUNK_SIZE);
  let cursor = request.cursor;
  let chunkSize = request.limit;
  for (;;) {
    const read = await input.readRows({
      sort: request.sort,
      ...(cursor === undefined ? {} : { cursor }),
      limit: chunkSize,
    });
    const isKept = await input.isKept(read);
    if (!isKept.isOk) return isKept;
    kept.push(...read.filter((_, index) => isKept.value[index] === true));
    const last = read.at(-1);
    if (kept.length >= request.limit || read.length < chunkSize || last === undefined) {
      return ok(kept.slice(0, request.limit));
    }
    cursor = request.sort.map((field) => input.valueOf(last, field.field));
    chunkSize = Math.min(chunkSize * 2, maxChunkSize);
  }
}
