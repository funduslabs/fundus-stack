/** A module whose pages the router could not mount, and why. */
export interface IRefusedModule {
  /** The module's slug. */
  readonly slug: string;
  /** Why its pages were refused. */
  readonly reason: string;
}
