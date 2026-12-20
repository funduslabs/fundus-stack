/** What the form of a customer module holds, as typed. */
export interface ICustomerModuleDraft {
  /** `x-` and a name; only when registering. */
  readonly slug: string;
  /** The name the console shows. */
  readonly name: string;
  /** What the module is for. */
  readonly description: string;
  /** The `https` base URL of the module's server. */
  readonly url: string;
}
