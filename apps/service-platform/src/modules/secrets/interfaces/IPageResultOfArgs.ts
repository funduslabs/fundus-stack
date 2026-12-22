import type { IJsonApiResource, IListPage } from "@fundusstack/server";

/** Input of `pageResultOf`. */
export interface IPageResultOfArgs<TRow> {
  /** The page that was read. */
  readonly page: IListPage<TRow>;
  /** The validated query, for `fields[…]`. */
  readonly query: Readonly<Record<string, unknown>>;
  /** The resource of a row. */
  readonly toResource: (row: TRow) => IJsonApiResource;
}
