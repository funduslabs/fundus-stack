/** Taking back a role or permission from one row of a table. */
export interface IRemoval<TItem> {
  /** Whether a removal is being sent; every remove button waits. */
  readonly isRemoving: boolean;
  /** Takes back the role or permission of a row; a refusal shows in a toast. */
  readonly remove: (item: TItem) => void;
}
