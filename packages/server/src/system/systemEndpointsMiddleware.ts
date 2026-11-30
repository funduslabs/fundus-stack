import { FundusError } from "@fundusstack/core";
import type { NextHandler } from "../interfaces/NextHandler.ts";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import type { SystemEndpoint } from "./interfaces/SystemEndpoint.ts";
import { handleLiveness } from "./handleLiveness.ts";
import { handleReadiness } from "./handleReadiness.ts";
import { handleVersion } from "./handleVersion.ts";

/** The endpoints outside the API document, by path. */
const SYSTEM_ENDPOINTS: Readonly<Record<string, SystemEndpoint>> = {
  "/health/live": handleLiveness,
  "/health/ready": handleReadiness,
  "/version": handleVersion,
};

/**
 * Answers `GET /health/live`, `/health/ready` and `/version` at the host
 * root, before tenant resolution and authentication. They are protocol
 * endpoints outside the API document (ADR 0010).
 */
export async function systemEndpointsMiddleware<TContext extends ServerRequestContext>(
  context: TContext,
  next: NextHandler<TContext>,
): Promise<Response> {
  const endpoint = SYSTEM_ENDPOINTS[context.url.pathname];
  if (endpoint === undefined) return next(context);
  if (context.request.method !== "GET" && context.request.method !== "HEAD") {
    throw new FundusError("method_not_allowed", `${context.request.method} is not allowed here; use GET.`, {
      status: 405,
      details: { headers: { allow: "GET" } },
    });
  }
  return endpoint(context);
}
