/** The conditions of a list of folders. */
export interface ISecretFolderFilters {
  /** The folders the caller may see; `undefined` when they are checked afterwards or all are visible. */
  readonly visibleIds?: readonly string[] | undefined;
  /** Only folders directly in this one. */
  readonly parentId?: string;
  /** Only the folders at these paths. */
  readonly paths?: readonly string[];
  /** Only folders whose path contains this text. */
  readonly search?: string;
}
