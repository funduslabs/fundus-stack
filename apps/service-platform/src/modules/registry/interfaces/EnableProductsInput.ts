import type { Actor } from "@fundusstack/core";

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
