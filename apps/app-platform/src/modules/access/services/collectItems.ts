import type { IResult } from "@fundusstack/core";
import type { ApiError } from "@fundusstack/platform-sdk";
import { valueOrThrow } from "@fundusstack/platform-sdk/react";

/**
 * Every item of an async iterable over the pages of a list; a failed page
 * is thrown for the query that reads them.
 *
 * @param items The items, page by page.
 * @returns All of them.
 */
export async function collectItems<TItem>(items: AsyncIterable<IResult<TItem, ApiError>>): Promise<TItem[]> {
  const all: TItem[] = [];
  for await (const item of items) all.push(valueOrThrow(item));
  return all;
}
