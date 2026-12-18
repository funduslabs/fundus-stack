/**
 * One line of SpiceDB's streamed `LookupResources` answer.
 */
export interface ILookupResourcesLine {
  /** A resource the subject has the permission on. */
  readonly result?: { readonly resourceObjectId: string; readonly permissionship?: string };
  /** Why the stream broke off. */
  readonly error?: { readonly message?: string };
}
