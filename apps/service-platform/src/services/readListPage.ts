import { type ListPage, type ListPageInput, readListPage as readListPageResult } from "@fundusstack/server";
import { orThrowHttpError } from "./orThrowHttpError.ts";

/** `readListPage` of `@fundusstack/server`, throwing its error. */
export async function readListPage<TRow>(input: ListPageInput<TRow>): Promise<ListPage<TRow>> {
  return orThrowHttpError(await readListPageResult(input));
}
