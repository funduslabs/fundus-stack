import { type IMemoized, memoize } from "@fundusstack/core";
import { createProductRegistry } from "../services/createProductRegistry.ts";
import type { ProductRegistry } from "../interfaces/ProductRegistry.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/** The products of the installation, kept current by the registry. */
export const useProductRegistry: IMemoized<ProductRegistry> = memoize(() =>
  createProductRegistry(usePlatformConfig()),
);
