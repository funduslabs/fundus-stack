import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createProductRegistry } from "../services/createProductRegistry.ts";
import { createProductRegistryStore } from "../services/createProductRegistryStore.ts";
import type { IProductRegistryStore } from "../interfaces/IProductRegistryStore.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/** The store of the installation's products, kept current by the registry. */
export const useProductRegistryStore: IMemoized<IProductRegistryStore> = memoize(() =>
  createProductRegistryStore(createProductRegistry(usePlatformConfig())),
);
