import { type ReactNode } from "react";

export interface ISidebarStackProps {
  /** How deep the content is, e.g. 0 for the main pages and 1 for a settings area opened from them. */
  readonly level: number;
  readonly children: ReactNode;
}
