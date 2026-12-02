import type { ProductManifest } from "../../../shared/products/index.ts";
import type { ManifestReading } from "./ManifestReading.ts";

/**
 * The manifests of the configured products, in configuration order, before
 * or after their event prefixes were claimed (ADR G-0016 §6.1.3).
 */
export interface EventPrefixClaims {
  /** The slugs of the configured products, in configuration order. */
  readonly slugs: readonly string[];
  /** What reading each product's manifest gave, in the same order. */
  readonly readings: readonly ManifestReading[];
  /** The last accepted manifest of each product, by slug. */
  readonly stored: ReadonlyMap<string, ProductManifest>;
}
