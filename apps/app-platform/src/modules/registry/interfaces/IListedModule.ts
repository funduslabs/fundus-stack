/** A module of the tenant as `GET /organization/modules` lists it, with where it comes from. */
export interface IListedModule {
  /** The slug of its registration. */
  readonly slug: string;
  /** The name of its registration. */
  readonly name: string;
  /** `installation` for a product or extension of the installation, `tenant` for a customer module. */
  readonly source: "installation" | "tenant";
}
