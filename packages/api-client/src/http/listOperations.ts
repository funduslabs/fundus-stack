import type { ListOperations } from "../interfaces/ListOperations.ts";
import type { ResourcePage } from "../interfaces/ResourcePage.ts";
import { readPages } from "./readPages.ts";

/** `list` and `page` of a list, both on the request of one page. */
export function listOperations<TInput, TItem>(
  service: string,
  readPage: (
    input: TInput | undefined,
    after: string | undefined,
    signal: AbortSignal | undefined,
  ) => Promise<ResourcePage<TItem>>,
): ListOperations<TInput, TItem> {
  return {
    list: (input) => readPages(service, (after) => readPage(input, after, undefined)),
    page: (input) => readPage(input, input?.after, input?.signal),
  };
}
