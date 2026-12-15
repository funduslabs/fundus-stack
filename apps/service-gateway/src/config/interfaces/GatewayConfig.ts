import type { z } from "zod";
import type { gatewayConfigSchema } from "../gatewayConfigSchema.ts";

/** The validated `gateway` section of `fundus.config.yaml`. */
export type GatewayConfig = z.output<typeof gatewayConfigSchema>;
