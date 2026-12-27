import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IApiError } from "../interfaces/IApiError.ts";
import type { IListOperations } from "../interfaces/IListOperations.ts";
import type { IResourcePage } from "../interfaces/IResourcePage.ts";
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
  ) => Promise<IResult<IResourcePage<TItem>, IApiError>>,
): IListOperations<TInput, TItem> {
  return {
    list: (input) => readPages(service, (after) => readPage(input, after, undefined)),
    page: (input) => readPage(input, input?.after, input?.signal),
  };
}
