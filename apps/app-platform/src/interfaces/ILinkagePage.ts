import type { ILinkage } from "./ILinkage.ts";

/** One page of a linkage, with the link of the next one. */
export interface ILinkagePage {
  /** The linkage of the page. */
  readonly data: readonly ILinkage[];
  /** The link of the next page, if any. */
  readonly links?: { readonly next?: string | null };
}
