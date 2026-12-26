import type { H3Event } from "h3";
import type { IHttpApplication } from "./IHttpApplication.ts";
import type { IResponseDefinition } from "./IResponseDefinition.ts";

/**
 * What {@link respondToOperation} needs.
 */
export interface IRespondToOperationArgs {
  /**
   * The successful responses of the operation, keyed by status code, as
   * its `defineRouteMeta` documents them: media type, zod schema of the
   * body and the headers (`ETag`). Error responses are written by the
   * error handler and are not listed.
   */
  readonly responses: Readonly<Record<string, IResponseDefinition>>;
  /** The application context of the event; its `server.shouldValidateResponses` switches validation on. */
  readonly applicationOf: (event: H3Event) => Pick<IHttpApplication, "server">;
}
