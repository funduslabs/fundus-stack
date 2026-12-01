import type { H3Event } from "h3";
import type { HttpApplication } from "../../interfaces/HttpApplication.ts";

/**
 * What {@link createErrorHandler} needs from the service.
 */
export interface ErrorHandlerInput {
  /**
   * The application context of the event, as the service's Nitro plugin
   * attached it; `undefined` for an error before the plugin's request hook
   * (a malformed URL), which Nitro's own handler answers.
   */
  readonly applicationOf: (event: H3Event) => Pick<HttpApplication, "logger" | "server"> | undefined;
}
