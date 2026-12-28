import type { ReactNode } from "react";

/** Props of `PanelEntry`. */
export interface IPanelEntryProps {
  /** The path of the page the entry opens. */
  readonly to: string;
  /** The icon of its kind, a name of the icon set of `NavigationIcon`. */
  readonly icon: string;
  /** Its name. */
  readonly name: string;
  /** A short text below the name, if any. */
  readonly hint?: ReactNode;
}
