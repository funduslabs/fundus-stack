import type { IPlatformConfig } from "./IPlatformConfig.ts";

/**
 * One product of `platform.products` in `fundus.config.yaml`.
 */
export type IProductConfig = IPlatformConfig["products"][number];
