import { type ReactNode } from "react";

/** Props of {@link SidebarStack}. */
export interface ISidebarStackProps {
  /** How deep the content is, e.g. 0 for the main pages and 1 for a settings area opened from them. */
  readonly level: number;
  /** The content of the current level. */
  readonly children: ReactNode;
}
