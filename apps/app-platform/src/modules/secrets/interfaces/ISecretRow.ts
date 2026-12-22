/** A folder or secret in a table of the secret pages. */
export interface ISecretRow {
  /** Identifies the row. */
  readonly id: string;
  /** Whether the row opens a folder or a secret. */
  readonly kind: "folder" | "secret";
  /** The name of the folder or secret. */
  readonly name: string;
  /** The path of the folder it is in. */
  readonly path: string;
  /** What it opens: the path of a folder, or the reference of a secret; none for an entry of a source that no reference can name. */
  readonly target: string | undefined;
  /** The name of the secret source; none for the internal store. */
  readonly sourceName: string | undefined;
  /** When it last changed, if that is known. */
  readonly updatedAt: string | undefined;
}
