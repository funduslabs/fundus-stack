import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IApiError } from "../interfaces/IApiError.ts";
import type { IResourcePage } from "../interfaces/IResourcePage.ts";

/**
 * Iterates over every item of a list, page by page.
 *
 * @param service - The name of the service.
 * @param readPage - Reads the page after a cursor.
 * @returns Every item as a successful result; a failed page, or `internal`
 *   (`502`) for a repeated cursor, as one failed result that ends the iteration.
 */
export async function* readPages<TItem>(
  service: string,
  readPage: (after: string | undefined) => Promise<IResult<IResourcePage<TItem>, IApiError>>,
): AsyncGenerator<IResult<TItem, IApiError>> {
  const seen = new Set<string>();
  let after: string | undefined;
  do {
    const page = await readPage(after);
    if (!page.isOk) {
      yield page;
      return;
    }
    for (const item of page.value.items) yield ok(item);
    after = page.value.after;
    if (after !== undefined && seen.has(after)) {
      yield err({
        code: "internal",
        detail: `The ${service} repeated the cursor ${after}.`,
        status: 502,
        errors: [],
      });
      return;
    }
    if (after !== undefined) seen.add(after);
  } while (after !== undefined);
}
