/** A custom role to rename, as it was read. */
export interface IRoleEdit {
  /** Renames a role. */
  readonly mode: "edit";
  /** The role as read. */
  readonly role: { readonly id: string; readonly name: string; readonly description: string };
  /** Its `ETag`, which the change sends as `If-Match`. */
  readonly etag: string | undefined;
}
