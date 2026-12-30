/** Props of `TeamRowsSkeleton`. */
export interface ITeamRowsSkeletonProps {
  /** Which rows are being read; those of teams are higher. */
  readonly kind: "teams" | "members";
  /** How many there are, as far as known. */
  readonly count: number | undefined;
  /** The rows are not below another team, so they are further apart. */
  readonly isTopLevel?: boolean;
}
