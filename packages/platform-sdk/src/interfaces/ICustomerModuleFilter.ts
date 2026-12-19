/** `filter[…]` of `customerModules.list`. */
export interface ICustomerModuleFilter {
  /** Modules in any of these states. */
  readonly status?: readonly ("active" | "disabled")[];
}
