import type { IProductRegistry } from "../interfaces/IProductRegistry.ts";
import type { IProductRegistryStore } from "../interfaces/IProductRegistryStore.ts";

/**
 * A store of the installation's products.
 *
 * @param initial - The products before the first refresh.
 * @returns The store.
 */
export function createProductRegistryStore(initial: IProductRegistry): IProductRegistryStore {
  let current = initial;
  return {
    read: () => current,
    write: (registry) => {
      current = registry;
    },
  };
}
