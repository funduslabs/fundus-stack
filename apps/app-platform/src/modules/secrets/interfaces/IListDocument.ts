/** The document of a list as the platform answers it. */
export interface IListDocument<TItem> {
  /** The resources of the page. */
  readonly data: readonly TItem[];
  /** The links to the other pages. */
  readonly links?: { readonly next?: string | null };
}
