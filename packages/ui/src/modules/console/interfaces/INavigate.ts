import type { IConsolePage } from "./IConsolePage.ts";

/** Opens a page of the example console, and for the server page the server with the ID `serverId`. */
export interface INavigate {
  (page: IConsolePage, serverId?: string): void;
}
