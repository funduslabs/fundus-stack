import type { INavigate } from "./INavigate.ts";

/** Props of {@link ServersPage}. */
export interface IServersPageProps {
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
