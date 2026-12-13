import type { Actor } from "@funduslabs/core";

/**
 * Products to enable for a tenant.
 */
export interface EnableProductsInput {
  /** The tenant. */
  readonly tenantId: string;
  /** The slugs of the products. */
  readonly products: readonly string[];
  /** Who does it. */
  readonly actor: Actor;
}
