import type { IProductRegistry } from "./IProductRegistry.ts";

/** Holds the products of the installation, which the registry replaces as a whole. */
export interface IProductRegistryStore {
  /** The current products. */
  readonly read: () => IProductRegistry;
  /** Replaces the products. */
  readonly write: (registry: IProductRegistry) => void;
}
