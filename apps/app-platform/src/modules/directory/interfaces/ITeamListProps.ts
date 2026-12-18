import type { ITeam } from "@fundusstack/platform-sdk";

/** Props of `TeamList`. */
export interface ITeamListProps {
  /** The teams. */
  readonly teams: readonly ITeam[];
  /** The accessible name of the list. */
  readonly label: string;
  /** Whether each team can show its subteams (not in search results, which are flat). */
  readonly isExpandable: boolean;
  /** Whether there are more teams to read. */
  readonly hasMore: boolean;
  /** Whether the next page is being read. */
  readonly isLoadingMore: boolean;
  /** Reads the next page. */
  readonly onLoadMore: () => void;
}
