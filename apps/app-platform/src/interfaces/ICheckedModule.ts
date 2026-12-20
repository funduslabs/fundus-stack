/** The registration of a customer module whose checks run. */
export interface ICheckedModule {
  /** The registered slug, which the configuration's slug must equal. */
  readonly slug: string;
  /** The registered name. */
  readonly name: string;
}
