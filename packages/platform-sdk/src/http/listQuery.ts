import type { SortedListInput } from "../interfaces/SortedListInput.ts";
import { filterQuery } from "./filterQuery.ts";

/** The query of one page of a list: `filter[…]`, `sort`, `page[size]` and `page[after]`. */
export function listQuery(
  input: SortedListInput<object> | undefined,
  after: string | undefined,
): Record<string, string | number> {
  return {
    ...filterQuery(input?.filter),
    ...(input?.sort === undefined ? {} : { sort: input.sort }),
    ...(input?.pageSize === undefined ? {} : { "page[size]": input.pageSize }),
    ...(after === undefined ? {} : { "page[after]": after }),
  };
}
