/** `filter[…]` of `customerModules.list`. */
export interface CustomerModuleFilter {
  readonly status?: readonly ("active" | "disabled")[];
}
