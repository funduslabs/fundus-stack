import type { IMcpServer } from "./IMcpServer.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ServersTable}. */
export interface IServersTableProps {
  /** The servers the filters let through. */
  readonly servers: readonly IMcpServer[];
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
