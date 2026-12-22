import type { IListDocument } from "../interfaces/IListDocument.ts";
import type { IListPage } from "../interfaces/IListPage.ts";
import { nextCursorOf } from "./nextCursorOf.ts";

/**
 * The items of a list document and the cursor of the page after it.
 *
 * @param document The document of the platform.
 * @returns The page.
 */
export function listPageOf<TItem>(document: IListDocument<TItem> | undefined): IListPage<TItem> {
  return { items: document?.data ?? [], after: nextCursorOf(document?.links?.next) };
}
