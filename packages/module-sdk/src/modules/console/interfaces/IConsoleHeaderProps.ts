import type { IConsolePage } from "./IConsolePage.ts";
import type { IMcpServer } from "./IMcpServer.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ConsoleHeader}. */
export interface IConsoleHeaderProps {
  /** The open page. */
  readonly page: IConsolePage;
  /** The open server, named in the breadcrumb on the server page. */
  readonly server: IMcpServer;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
  /** Opens the command menu. */
  readonly onOpenPalette: () => void;
}
