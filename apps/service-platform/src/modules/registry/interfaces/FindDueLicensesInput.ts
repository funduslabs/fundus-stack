/**
 * How many due licenses the sweeper takes in one round.
 */
export interface FindDueLicensesInput {
  /** Most licenses to return. */
  readonly limit: number;
}
