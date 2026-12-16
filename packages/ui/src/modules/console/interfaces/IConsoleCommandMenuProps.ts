import type { INavigate } from "./INavigate.ts";

/** Props of {@link ConsoleCommandMenu}. */
export interface IConsoleCommandMenuProps {
  /** Whether the menu is open. */
  readonly isOpen: boolean;
  /** Called when the menu opens or closes. */
  readonly onOpenChange: (isOpen: boolean) => void;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
