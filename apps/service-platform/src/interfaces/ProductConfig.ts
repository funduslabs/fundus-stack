import type { PlatformConfig } from "./PlatformConfig.ts";

/**
 * One product of `platform.products` in `fundus.config.yaml`.
 */
export type ProductConfig = PlatformConfig["products"][number];
