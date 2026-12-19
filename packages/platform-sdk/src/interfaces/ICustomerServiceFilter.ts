/** `filter[…]` of `customerServices.list`. */
export interface ICustomerServiceFilter {
  /** Services in any of these states. */
  readonly status?: readonly ("active" | "disabled")[];
}
