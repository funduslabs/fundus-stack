import type { IConsolePage } from "./IConsolePage.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ConsoleSidebarNav}. */
export interface IConsoleSidebarNavProps {
  /** The open page. */
  readonly page: IConsolePage;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
