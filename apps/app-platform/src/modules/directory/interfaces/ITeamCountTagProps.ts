import type { ReactNode } from "react";

/** Props of `TeamCountTag`. */
export interface ITeamCountTagProps {
  /** The id of the entry of the sidebar whose icon the tag has. */
  readonly navigationId: "users" | "teams" | "roles";
  /** The number. */
  readonly count: number;
  /** What the number counts, in words, e.g. "3 Members". */
  readonly label: string;
  /** What is counted, by name, rendered once the panel opens. */
  readonly children: ReactNode;
}
