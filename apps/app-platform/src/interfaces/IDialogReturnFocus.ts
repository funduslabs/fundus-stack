/** The focus handlers of a dialog's content. */
export interface IDialogReturnFocus {
  /** Remembers the element that had focus when the dialog opened. */
  readonly onOpenAutoFocus: () => void;
  /** Puts focus back on that element when the dialog closes. */
  readonly onCloseAutoFocus: (event: Event) => void;
}
