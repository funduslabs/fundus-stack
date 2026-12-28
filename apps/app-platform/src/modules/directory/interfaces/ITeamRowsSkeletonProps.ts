/** Props of `TeamRowsSkeleton`. */
export interface ITeamRowsSkeletonProps {
  /** Which rows are being read; those of teams are higher. */
  readonly kind: "teams" | "members";
  /** How many there are, as far as known. */
  readonly count: number | undefined;
}
