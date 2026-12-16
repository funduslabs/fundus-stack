import type { IConsolePage } from "./IConsolePage.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ConsolePageCommandItem}. */
export interface IConsolePageCommandItemProps {
  /** The page the item opens. */
  readonly target: IConsolePage;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
