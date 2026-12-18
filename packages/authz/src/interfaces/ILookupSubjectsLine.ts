/**
 * One line of SpiceDB's streamed `LookupSubjects` answer.
 */
export interface ILookupSubjectsLine {
  /** A subject that has the permission. */
  readonly result?: {
    readonly subject?: { readonly subjectObjectId: string; readonly permissionship?: string };
  };
  /** Why the stream broke off. */
  readonly error?: { readonly message?: string };
}
