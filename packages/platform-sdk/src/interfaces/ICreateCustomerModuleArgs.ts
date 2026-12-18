/** A customer module to register. */
export interface ICreateCustomerModuleArgs {
  /** `x-` and a name of lower-case letters, digits and hyphens; unique in the organisation, never changes. */
  readonly slug: string;
  /** Name, at most 100 characters. */
  readonly name: string;
  /** What the module is for, at most 500 characters; empty by default. */
  readonly description?: string;
  /** Base URL of the module's server: `https`, without user name, password, query or fragment. */
  readonly url: string;
  /** `active` by default; `disabled` registers the module switched off. */
  readonly status?: "active" | "disabled";
}
