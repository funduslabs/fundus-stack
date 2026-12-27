/** What a menu needs to open something once it has closed. */
export interface IAfterMenu {
  /** The `onSelect` of the item. */
  readonly handleSelect: () => void;
  /** The `onCloseAutoFocus` of the content of the menu. */
  readonly handleCloseAutoFocus: () => void;
}
