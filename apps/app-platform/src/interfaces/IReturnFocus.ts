/** What `useReturnFocus` hands a dialog and the button that opens it. */
export interface IReturnFocus {
  /** Remembers the button that opened the dialog. */
  readonly remember: (opener: HTMLElement) => void;
  /** Puts focus back when the dialog closes. */
  readonly onCloseAutoFocus: (event: Event) => void;
}
