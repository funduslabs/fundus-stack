import type { IMcpServer } from "./IMcpServer.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ServerNameCell}. */
export interface IServerNameCellProps {
  /** The server. */
  readonly server: IMcpServer;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
