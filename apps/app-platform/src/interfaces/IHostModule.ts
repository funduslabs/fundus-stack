/** A module of the tenant, as the platform lists it (`GET /organization/modules`). */
export interface IHostModule {
  /** The slug of its registration; its pages are below `/<slug>`. */
  readonly slug: string;
  /** The name of its registration. */
  readonly name: string;
  /** Its place in the list: the registration order, which decides conflicts. */
  readonly position: number;
}
