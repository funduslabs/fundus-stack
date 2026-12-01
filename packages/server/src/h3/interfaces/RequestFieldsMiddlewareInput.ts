import type { H3Event } from "h3";
import type { HttpApplication } from "../../interfaces/HttpApplication.ts";

/**
 * What {@link createRequestFieldsMiddleware} needs from the service.
 */
export interface RequestFieldsMiddlewareInput {
  /** The application context of the event, as the service's Nitro plugin attached it. */
  readonly applicationOf: (event: H3Event) => Pick<HttpApplication, "logger" | "server" | "telemetry">;
}
