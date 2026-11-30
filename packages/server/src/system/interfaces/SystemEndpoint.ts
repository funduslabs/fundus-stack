import type { ServerRequestContext } from "../../interfaces/ServerRequestContext.ts";

/**
 * An endpoint outside the API document, such as `/health/live`.
 */
export type SystemEndpoint = (context: ServerRequestContext) => Promise<Response>;
