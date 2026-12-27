/** `filter[…]` of `permissions.list`. */
export interface IPermissionFilter {
  /** `platform` or product slugs, e.g. `gateway`. */
  readonly namespace?: readonly string[];
  /** Product slugs, e.g. `gateway`. */
  readonly product?: readonly string[];
}
