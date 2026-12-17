/** The button that opened a dialog and the card or table row it stands in. */
export interface IRowOpener {
  /** The button. */
  readonly element: HTMLElement;
  /** Its card (`[data-product]`) or table row, if any. */
  readonly container: HTMLElement | null;
}
