/** What the parts of an `AppShell` read from it: the drawer and which bars there are. */
export interface IAppShellContextValue {
  /** Opens or closes the navigation drawer on small screens. */
  readonly setMobileNavOpen: (isOpen: boolean) => void;
  /** Whether a top bar holds the drawer's button, so the content header does not. */
  readonly hasTopBar: boolean;
  /** Whether there is a sidebar, and so a drawer to open at all. */
  readonly hasSidebar: boolean;
  /** The place below the scrolling area where a `SaveBar` appears; `null` until the shell is on the page. */
  readonly footer: HTMLElement | null;
  /** The area below the top bar, where a `Drawer` opens; `null` until the shell is on the page. */
  readonly area: HTMLElement | null;
}
