import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IApiError } from "../interfaces/IApiError.ts";
import type { ISortedListSelection } from "../interfaces/ISortedListSelection.ts";
import { filterQuery } from "./filterQuery.ts";

/** The query of one page of a list: `filter[…]`, `sort`, `page[size]` and `page[after]`.
 *
 * @param input - The filter, sort and page size of the list; absent for an unfiltered list.
 * @param after - The cursor of the page to fetch; absent for the first page.
 * @returns The query parameters, or the `IApiError` of a filter that cannot be written.
 */
export function listQuery(
  input: ISortedListSelection<object> | undefined,
  after: string | undefined,
): IResult<Record<string, string | number>, IApiError> {
  const filter = filterQuery(input?.filter);
  if (!filter.isOk) return filter;
  return ok({
    ...filter.value,
    ...(input?.sort === undefined ? {} : { sort: input.sort }),
    ...(input?.pageSize === undefined ? {} : { "page[size]": input.pageSize }),
    ...(after === undefined ? {} : { "page[after]": after }),
  });
}
