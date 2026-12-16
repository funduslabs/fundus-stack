import type { IMcpServer } from "./IMcpServer.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ServerActionsMenu}. */
export interface IServerActionsMenuProps {
  /** The server. */
  readonly server: IMcpServer;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
