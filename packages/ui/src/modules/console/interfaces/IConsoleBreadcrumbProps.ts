import type { IConsolePage } from "./IConsolePage.ts";
import type { IMcpServer } from "./IMcpServer.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ConsoleBreadcrumb}. */
export interface IConsoleBreadcrumbProps {
  /** The open page. */
  readonly page: IConsolePage;
  /** The open server, named on the server page. */
  readonly server: IMcpServer;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
