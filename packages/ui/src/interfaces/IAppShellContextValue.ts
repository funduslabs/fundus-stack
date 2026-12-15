export interface IAppShellContextValue {
  readonly setMobileNavOpen: (isOpen: boolean) => void;
  /** Whether a top bar holds the drawer's button, so the content header does not. */
  readonly hasTopBar: boolean;
  /** Whether there is a sidebar, and so a drawer to open at all. */
  readonly hasSidebar: boolean;
}
