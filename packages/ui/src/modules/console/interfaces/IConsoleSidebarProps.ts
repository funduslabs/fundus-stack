import type { IConsolePage } from "./IConsolePage.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ConsoleSidebar}. */
export interface IConsoleSidebarProps {
  /** The open page. */
  readonly page: IConsolePage;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
