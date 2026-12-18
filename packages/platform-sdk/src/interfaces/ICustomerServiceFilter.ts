/** `filter[…]` of `customerServices.list`. */
export interface ICustomerServiceFilter {
  readonly status?: readonly ("active" | "disabled")[];
}
