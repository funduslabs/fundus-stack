import type { IConsolePage } from "./IConsolePage.ts";
import type { IMcpServer } from "./IMcpServer.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ConsolePageContent}. */
export interface IConsolePageContentProps {
  /** The open page. */
  readonly page: IConsolePage;
  /** The server that the server page shows. */
  readonly server: IMcpServer;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
