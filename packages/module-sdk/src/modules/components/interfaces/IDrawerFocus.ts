/** The handlers that move the focus into a drawer and back. */
export interface IDrawerFocus {
  /** Called when the drawer has opened. */
  readonly onOpenAutoFocus: (event: Event) => void;
  /** Called when the drawer has closed. */
  readonly onCloseAutoFocus: (event: Event) => void;
}
