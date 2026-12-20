/** A module of the tenant, as the platform lists it (`GET /organization/modules`). */
export interface IHostModule {
  /** The slug of its registration; its pages are below `/<slug>`. */
  readonly slug: string;
  /** The name of its registration. */
  readonly name: string;
  /** Its place in the list: the registration order, which decides conflicts. */
  readonly position: number;
  /**
   * The origin of the developer's local module that takes this module's
   * place, only for this user: the host loads it directly from there
   * instead of from the module proxy.
   */
  readonly localUrl?: string;
}
