/** The state behind `useRolePermissionsDraft`. */
export interface IRolePermissionsDraftState {
  /** The version the draft started from. */
  readonly etag: string | undefined;
  /** The permission ids the role held in that version. */
  readonly held: readonly string[];
  /** The permission ids chosen. */
  readonly selected: ReadonlySet<string>;
}
