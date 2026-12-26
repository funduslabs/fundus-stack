/**
 * The id an update document names and the id of the resource it is sent to.
 */
export interface ICheckDocumentIdArgs {
  /** `data.id` of the document. */
  readonly documentId: string;
  /** Id of the resource of the path (or of the singleton). */
  readonly resourceId: string;
}
