/** `filter[…]` of `customerModules.list`. */
export interface ICustomerModuleFilter {
  readonly status?: readonly ("active" | "disabled")[];
}
