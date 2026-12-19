/**
 * A team that moves from one parent to another.
 */
export interface IToTeamParentUpdatesArgs {
  /** Id of the team. */
  readonly teamId: string;
  /** The parent before; null for a top-level team. */
  readonly from: string | null;
  /** The parent after; null for a top-level team. */
  readonly to: string | null;
}
