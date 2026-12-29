/** The width of a `Drawer`. */
export interface IDrawerWidth {
  /** What the drawer opens in. */
  readonly area: HTMLElement;
  /** The width in pixels the user chose last. */
  readonly width: number;
  /** Keeps another width. */
  readonly setWidth: (width: number) => void;
}
