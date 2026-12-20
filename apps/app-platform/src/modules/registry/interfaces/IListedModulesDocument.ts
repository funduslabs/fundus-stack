/** A page of `GET /organization/modules`, with the source of every module. */
export interface IListedModulesDocument {
  /** The modules of the page. */
  readonly data: readonly {
    readonly id: string;
    readonly attributes: { readonly name?: string; readonly source?: "installation" | "tenant" };
  }[];
  /** The link of the next page, if any. */
  readonly links?: { readonly next?: string | null };
}
