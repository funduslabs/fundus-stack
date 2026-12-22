/** A folder to create. */
export interface INewFolder {
  /** The id of the folder it is created in. */
  readonly parentId: string;
  /** Its name. */
  readonly name: string;
  /** The secret source that backs it; none for the internal store. */
  readonly source: { readonly id: string; readonly path: string } | undefined;
}
