import type { ITeam } from "@fundusstack/platform-sdk";

/** Props of `TeamList`. */
export interface ITeamListProps {
  /** The teams. */
  readonly teams: readonly ITeam[];
  /** The search whose matches in the names are marked, if any. */
  readonly search?: string;
  /** The accessible name of the list. */
  readonly label: string;
  /** Whether each team can show its subteams (not in search results, which are flat unless they show members). */
  readonly isExpandable: boolean;
  /** Whether an open team also shows its direct members; not by default. */
  readonly shouldShowMembers?: boolean;
  /** Whether the teams are open until the viewer closes them; not by default, and never their subteams. */
  readonly isOpenByDefault?: boolean;
  /** Whether the list is below a team in the tree, where the rows are closer together; not by default. */
  readonly isNested?: boolean;
  /** Whether there are more teams to read. */
  readonly hasMore: boolean;
  /** Whether the next page is being read. */
  readonly isLoadingMore: boolean;
  /** Reads the next page. */
  readonly onLoadMore: () => void;
}
