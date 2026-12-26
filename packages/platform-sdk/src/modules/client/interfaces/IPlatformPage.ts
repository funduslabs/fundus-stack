import type { IResourcePage } from "../../api/interfaces/IResourcePage.ts";

/** One page of a list: its items and the cursor of the next page. */
export interface IPlatformPage<TItem> extends IResourcePage<TItem> {}
