/** A page of `GET /organization/modules`. */
export interface IModulesDocument {
  /** The modules of the page. */
  readonly data: readonly {
    readonly id: string;
    readonly attributes: { readonly name?: string; readonly position?: number };
  }[];
  /** The link of the next page, if any. */
  readonly links?: { readonly next?: string | null };
}
