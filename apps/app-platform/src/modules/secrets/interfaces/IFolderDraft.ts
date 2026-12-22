/** A new folder as the form holds it. */
export interface IFolderDraft {
  /** Its name. */
  readonly name: string;
  /** Whether a secret source backs it. */
  readonly isFromSource: boolean;
  /** The id of the source; empty until the user chose one. */
  readonly sourceId: string;
  /** The open path in the source. */
  readonly sourcePath: string;
}
