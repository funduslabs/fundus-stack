import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * An endpoint outside the API document, such as `/health/live`.
 */
export type SystemEndpoint = (context: RequestContext) => Promise<Response>;
