/** The conditions of a list of secrets. */
export interface ISecretFilters {
  /** The secrets the caller may see; `undefined` when they are checked afterwards or all are visible. */
  readonly visibleIds?: readonly string[] | undefined;
  /** Only secrets directly in this folder. */
  readonly folderId?: string;
  /** Only secrets directly in the folders at these paths. */
  readonly paths?: readonly string[];
  /** Only secrets with these names. */
  readonly names?: readonly string[];
  /** Only secrets whose name or folder path contains this text. */
  readonly search?: string;
}
