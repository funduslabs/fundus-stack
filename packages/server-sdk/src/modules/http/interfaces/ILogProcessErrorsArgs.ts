import type { ILogger } from "@fundusstack/platform-sdk/core";
import type { H3Core } from "h3";

/**
 * What {@link logProcessErrors} needs from the service.
 */
export interface ILogProcessErrorsArgs {
  /** The Nitro app of the plugin; its h3 app stops printing errors itself. */
  readonly nitroApp: { readonly h3?: H3Core };
  /** The service logger. */
  readonly logger: ILogger;
}
