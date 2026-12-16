import { type IResult, ok } from "@fundusstack/core";
import type { ApiError } from "../interfaces/ApiError.ts";
import type { SortedListInput } from "../interfaces/SortedListInput.ts";
import { filterQuery } from "./filterQuery.ts";

/** The query of one page of a list: `filter[…]`, `sort`, `page[size]` and `page[after]`. */
export function listQuery(
  input: SortedListInput<object> | undefined,
  after: string | undefined,
): IResult<Record<string, string | number>, ApiError> {
  const filter = filterQuery(input?.filter);
  if (!filter.isOk) return filter;
  return ok({
    ...filter.value,
    ...(input?.sort === undefined ? {} : { sort: input.sort }),
    ...(input?.pageSize === undefined ? {} : { "page[size]": input.pageSize }),
    ...(after === undefined ? {} : { "page[after]": after }),
  });
}
