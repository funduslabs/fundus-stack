/**
 * A module of a tenant's user interface, in the order of the module list.
 */
export interface ITenantModule {
  /** Slug: that of the product, or `x-` and a name for a customer module. */
  readonly slug: string;
  /** Name. */
  readonly name: string;
  /** Description; empty when there is none. */
  readonly description: string;
  /** Who registered it: `installation` (configuration) or `tenant` (a customer module). */
  readonly source: "installation" | "tenant";
  /** Where the module's server is; for the module proxy, never sent to a browser. */
  readonly url: string;
}
