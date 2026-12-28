import type { ITeam } from "@fundusstack/platform-sdk";

/** A team with every team above it, as far as they are read. */
export interface ITeamAncestry {
  /** From the top-level team down to the team itself. */
  readonly teams: readonly ITeam[];
  /** Whether the teams are still read. */
  readonly isLoading: boolean;
  /** Why they could not be read, or `null`. */
  readonly error: Error | null;
}
