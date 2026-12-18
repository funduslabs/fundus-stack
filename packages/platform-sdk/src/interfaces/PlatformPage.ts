import type { IResourcePage } from "@fundusstack/api-client";

/** One page of a list: its items and the cursor of the next page. */
export type PlatformPage<TItem> = IResourcePage<TItem>;
