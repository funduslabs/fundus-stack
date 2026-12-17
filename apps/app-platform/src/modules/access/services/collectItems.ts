import { err, type IResult, ok } from "@fundusstack/core";
import type { ApiError } from "@fundusstack/platform-sdk";

/**
 * Every item of an async iterable over the pages of a list, or the error
 * of the first page that failed.
 *
 * @param items The items, page by page.
 * @returns All of them, or the failure.
 */
export async function collectItems<TItem>(
  items: AsyncIterable<IResult<TItem, ApiError>>,
): Promise<IResult<readonly TItem[], ApiError>> {
  const all: TItem[] = [];
  for await (const item of items) {
    if (!item.isOk) return err(item.error);
    all.push(item.value);
  }
  return ok(all);
}
