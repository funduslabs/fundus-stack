import type { ServerApplication } from "@fundusstack/server";
import type { GatewayConfig } from "../config/interfaces/GatewayConfig.ts";

/**
 * What the gateway creates once at start. It holds no state of its own
 * beyond the configuration.
 */
export interface ApplicationContext extends ServerApplication {
  /** The validated `gateway` section of `fundus.config.yaml`. */
  readonly config: GatewayConfig;
}
