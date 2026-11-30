import type { ServerApplication } from "./ServerApplication.ts";
import type { ServerRequestFields } from "./ServerRequestFields.ts";

/**
 * The context of one request as the HTTP layer sees it: the application
 * context plus what is known about the request. A service's request
 * context extends it (with the tenant, the principal).
 */
export interface ServerRequestContext extends ServerApplication, ServerRequestFields {
  /** Logger that adds `requestId` and `traceId` to every line. */
  readonly logger: ServerRequestFields["logger"];
}
