import type { IResult } from "@fundusstack/core";
import type { ApiError } from "../interfaces/ApiError.ts";
import type { ListOperations } from "../interfaces/ListOperations.ts";
import type { ResourcePage } from "../interfaces/ResourcePage.ts";
import { readPages } from "./readPages.ts";

/**
 * `{ list, page }` of a list on the read of one page.
 *
 * @param service - The name of the service.
 * @param readPage - Reads one page of the list.
 * @returns The list operations.
 */
export function listOperations<TInput, TItem>(
  service: string,
  readPage: (
    input: TInput | undefined,
    after: string | undefined,
    signal: AbortSignal | undefined,
  ) => Promise<IResult<ResourcePage<TItem>, ApiError>>,
): ListOperations<TInput, TItem> {
  return {
    list: (input) => readPages(service, (after) => readPage(input, after, undefined)),
    page: (input) => readPage(input, input?.after, input?.signal),
  };
}
