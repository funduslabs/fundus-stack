import type { ProductRegistry } from "./ProductRegistry.ts";

/**
 * What reading the registry needs from the application context.
 */
export interface RegistryContext {
  /** The products of the installation. */
  readonly registry: ProductRegistry;
}
