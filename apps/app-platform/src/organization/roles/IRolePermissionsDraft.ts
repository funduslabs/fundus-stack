/** The permissions of a role as the page edits them. */
export interface IRolePermissionsDraft {
  /** The version the draft started from; a change made meanwhile is refused (`412`). */
  readonly etag: string | undefined;
  /** The permission ids chosen. */
  readonly selected: ReadonlySet<string>;
  /** Whether the choice differs from what the role held when the draft started. */
  readonly isChanged: boolean;
  /** Changes the choice. */
  readonly select: (selected: ReadonlySet<string>) => void;
  /** Goes back to what the role held when the draft started. */
  readonly reset: () => void;
}
