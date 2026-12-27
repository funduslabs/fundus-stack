/** What `readListTotal` reads of a list document. */
export interface IListTotalDocument {
  /** The resources of the page. */
  readonly data: readonly unknown[];
  /** The next page, `null` at the end. */
  readonly links?: { readonly next?: string | null };
  /** The resources of all pages, when the platform counted them. */
  readonly meta?: { readonly page?: { readonly total?: number } };
}
