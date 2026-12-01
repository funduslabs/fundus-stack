import type { PlatformConfig } from "../../../config/interfaces/PlatformConfig.ts";

/**
 * One product of `platform.products` in `fundus.config.yaml`.
 */
export type ProductConfig = PlatformConfig["products"][number];
