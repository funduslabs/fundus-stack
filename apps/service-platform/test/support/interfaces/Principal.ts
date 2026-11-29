/**
 * Someone a scenario sends requests as, under the alias the feature gives it.
 */
export interface Principal {
  /** The alias in the feature, e.g. `alice`. */
  readonly alias: string;
  /** The mail address, unique per scenario. */
  readonly email: string;
  /** Headers that authenticate the principal (cookie or bearer token). */
  readonly headers: Readonly<Record<string, string>>;
}
