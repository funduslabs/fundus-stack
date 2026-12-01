import type { ListOperations } from "../interfaces/ListOperations.ts";
import type { PlatformPage } from "../interfaces/PlatformPage.ts";
import { readPages } from "./readPages.ts";

/** `list` and `page` of a list, both on the request of one page. */
export function listOperations<TInput, TItem>(
  readPage: (
    input: TInput | undefined,
    after: string | undefined,
    signal: AbortSignal | undefined,
  ) => Promise<PlatformPage<TItem>>,
): ListOperations<TInput, TItem> {
  return {
    list: (input) => readPages((after) => readPage(input, after, undefined)),
    page: (input) => readPage(input, input?.after, input?.signal),
  };
}
