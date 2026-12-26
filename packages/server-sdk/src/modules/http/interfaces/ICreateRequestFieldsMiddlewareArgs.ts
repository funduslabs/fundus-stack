import type { H3Event } from "h3";
import type { IHttpApplication } from "./IHttpApplication.ts";

/**
 * What {@link createRequestFieldsMiddleware} needs from the service.
 */
export interface ICreateRequestFieldsMiddlewareArgs {
  /** The application context of the event, as the service's Nitro plugin attached it. */
  readonly applicationOf: (event: H3Event) => Pick<IHttpApplication, "logger" | "server" | "telemetry">;
}
