/**
 * A customer module to register.
 */
export interface INewCustomerModule {
  /** Id. */
  readonly id: string;
  /** Slug, `x-` and a name. */
  readonly slug: string;
  /** Name. */
  readonly name: string;
  /** Description; empty when none was given. */
  readonly description: string;
  /** Base URL of the module's server, `https`. */
  readonly url: string;
  /** `active` or `disabled`. */
  readonly status: "active" | "disabled";
}
