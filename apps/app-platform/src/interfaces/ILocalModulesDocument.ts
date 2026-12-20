/** A page of `GET /auth/local-modules`. */
export interface ILocalModulesDocument {
  /** The local modules of the page. */
  readonly data: readonly {
    readonly id: string;
    readonly attributes: { readonly slug?: string; readonly url?: string; readonly isEnabled?: boolean };
  }[];
  /** The link of the next page, if any. */
  readonly links?: { readonly next?: string | null };
}
