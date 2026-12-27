import type { z } from "zod";
import type { proxyConfigSchema } from "../proxyConfigSchema.ts";

/** The validated `proxy` section of `fundus.config.yaml`. */
export type IProxyConfig = z.infer<typeof proxyConfigSchema>;
