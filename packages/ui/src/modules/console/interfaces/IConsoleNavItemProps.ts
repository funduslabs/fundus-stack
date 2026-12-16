import type { ReactNode } from "react";
import type { IConsolePage } from "./IConsolePage.ts";
import type { INavigate } from "./INavigate.ts";

/** Props of {@link ConsoleNavItem}. */
export interface IConsoleNavItemProps {
  /** The open page. */
  readonly page: IConsolePage;
  /** The page the item opens. */
  readonly target: IConsolePage;
  /** Icon before the label. */
  readonly icon: ReactNode;
  /** Number after the label. */
  readonly count?: number;
  /** Whether the item is marked active while its page is open. Defaults to `true`. */
  readonly canBeActive?: boolean;
  /** The label. */
  readonly children: ReactNode;
  /** Opens a page of the console. */
  readonly onNavigate: INavigate;
}
