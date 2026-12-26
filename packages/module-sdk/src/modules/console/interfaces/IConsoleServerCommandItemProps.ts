import type { IMcpServer } from "./IMcpServer.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ConsoleServerCommandItem}. */
export interface IConsoleServerCommandItemProps {
  /** The server the item opens. */
  readonly server: IMcpServer;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
