import type { Logger } from "@fundusstack/core";
import type { PlatformConfig } from "../../../config/interfaces/PlatformConfig.ts";

/**
 * What the realtime hub needs.
 */
export interface RealtimeHubInput {
  /** The platform configuration (`valkey.url`). */
  readonly config: PlatformConfig;
  /** Where connection problems are logged. */
  readonly logger: Logger;
}
