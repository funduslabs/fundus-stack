/**
 * What a role update changes.
 */
export interface IRoleChanges {
  /** New name. */
  readonly name?: string;
  /** New description. */
  readonly description?: string;
  /** Permissions added. */
  readonly added: readonly string[];
  /** Permissions removed. */
  readonly removed: readonly string[];
}
