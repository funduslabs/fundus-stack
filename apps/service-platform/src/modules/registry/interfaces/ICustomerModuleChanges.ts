/**
 * Columns of a customer module to set; absent ones stay.
 */
export interface ICustomerModuleChanges {
  /** Name. */
  readonly name?: string;
  /** Description. */
  readonly description?: string;
  /** Base URL. */
  readonly url?: string;
  /** `active` or `disabled`. */
  readonly status?: "active" | "disabled";
}
