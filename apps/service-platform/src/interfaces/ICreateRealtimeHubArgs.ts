import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { IPlatformConfig } from "./IPlatformConfig.ts";

/**
 * What the realtime hub needs.
 */
export interface ICreateRealtimeHubArgs {
  /** The platform configuration (`valkey.url`). */
  readonly config: IPlatformConfig;
  /** Where connection problems are logged. */
  readonly logger: ILogger;
}
