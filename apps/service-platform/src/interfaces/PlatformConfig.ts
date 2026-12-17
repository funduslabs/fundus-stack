import type { z } from "zod";
import type { platformConfigSchema } from "../schemas/platformConfigSchema.ts";

/**
 * The validated `platform` section of `fundus.config.yaml`, durations in milliseconds.
 */
export type PlatformConfig = z.output<typeof platformConfigSchema>;
