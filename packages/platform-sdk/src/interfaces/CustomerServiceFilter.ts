/** `filter[…]` of `customerServices.list`. */
export interface CustomerServiceFilter {
  readonly status?: readonly ("active" | "disabled")[];
}
