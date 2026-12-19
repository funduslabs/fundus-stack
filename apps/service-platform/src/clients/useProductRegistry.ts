import type { IProductRegistry } from "../interfaces/IProductRegistry.ts";
import { useProductRegistryStore } from "./useProductRegistryStore.ts";

/**
 * The products of the installation as the registry read them last.
 *
 * @returns The current products.
 */
export function useProductRegistry(): IProductRegistry {
  return useProductRegistryStore().read();
}
