/**
 * Which licenses a principal may read: all of the organization (members),
 * those of its own product (product principals), or none.
 */
export type LicenseReader =
  | { readonly kind: "all" }
  | { readonly kind: "product"; readonly product: string }
  | { readonly kind: "none" };
