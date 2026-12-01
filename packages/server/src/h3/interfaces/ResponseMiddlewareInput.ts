import type { H3Event } from "h3";
import type { HttpApplication } from "../../interfaces/HttpApplication.ts";
import type { ResponseDefinition } from "../../interfaces/ResponseDefinition.ts";

/**
 * What {@link createResponseMiddleware} needs.
 */
export interface ResponseMiddlewareInput {
  /**
   * The successful responses of the operation, keyed by status code, as
   * its `defineRouteMeta` documents them: media type, zod schema of the
   * body and the headers (`ETag`). Error responses are written by the
   * error handler and are not listed.
   */
  readonly responses: Readonly<Record<string, ResponseDefinition>>;
  /** The application context of the event; its `server.validateResponses` switches validation on. */
  readonly applicationOf: (event: H3Event) => Pick<HttpApplication, "server">;
}
