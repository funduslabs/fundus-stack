/**
 * One permission of the catalogue as the SpiceDB schema needs it
 * (ADR G-0012 §6.6): a platform permission or one of a product.
 */
export interface SchemaPermission {
  /** Permission id, `<namespace>.<name>`, e.g. `platform.manage_users`. */
  readonly id: string;
  /** `platform` or the product's namespace. */
  readonly namespace: string;
}
