export interface IAppShellContextValue {
  setMobileNavOpen: (isOpen: boolean) => void;
  /** Whether a top bar holds the drawer's button, so the content header does not. */
  hasTopBar: boolean;
  /** Whether there is a sidebar, and so a drawer to open at all. */
  hasSidebar: boolean;
}
