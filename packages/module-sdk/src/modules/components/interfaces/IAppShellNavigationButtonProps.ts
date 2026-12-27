import type { IAppShellContextValue } from "./IAppShellContextValue.ts";

/** Props of the button that opens the navigation drawer of an `AppShell`. */
export interface IAppShellNavigationButtonProps {
  /** The state of the surrounding `AppShell`. */
  readonly shell: IAppShellContextValue;
}
