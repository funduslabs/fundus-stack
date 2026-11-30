import type { ApplicationContext } from "../shared/interfaces/ApplicationContext.ts";
import { createRequestContext } from "./createRequestContext.ts";
import { dispatchOperation } from "./dispatcher/dispatchOperation.ts";
import { accessLogMiddleware } from "./middlewares/accessLogMiddleware.ts";
import { authenticationMiddleware } from "./middlewares/authenticationMiddleware.ts";
import { errorMiddleware } from "./middlewares/errorMiddleware.ts";
import { idempotencyMiddleware } from "./middlewares/idempotencyMiddleware.ts";
import { proxyMiddleware } from "./middlewares/proxyMiddleware.ts";
import { rateLimitMiddleware } from "./middlewares/rateLimitMiddleware.ts";
import { requestIdMiddleware } from "./middlewares/requestIdMiddleware.ts";
import { resolveTenantMiddleware } from "./middlewares/resolveTenantMiddleware.ts";
import { routeNotFoundMiddleware } from "./middlewares/routeNotFoundMiddleware.ts";
import { runPipeline } from "./runPipeline.ts";
import { systemEndpointsMiddleware } from "./system/systemEndpointsMiddleware.ts";

/**
 * The middlewares around the dispatcher, outermost first (ADR G-0013 §2.4):
 * requests to `/api/<slug>/…` of products go to the proxy, which runs its
 * own chain; tenant, authentication, rate limits and `Idempotency-Key` run
 * only for operations of the API document.
 */
const MIDDLEWARES = [
  requestIdMiddleware,
  accessLogMiddleware,
  errorMiddleware,
  systemEndpointsMiddleware,
  proxyMiddleware,
  routeNotFoundMiddleware,
  resolveTenantMiddleware,
  authenticationMiddleware,
  rateLimitMiddleware,
  idempotencyMiddleware,
];

/**
 * Answers one HTTP request of the service: creates the request context and
 * runs it through the middlewares into the dispatcher.
 */
export function handleRequest(application: ApplicationContext, request: Request): Promise<Response> {
  const context = createRequestContext(application, request);
  return runPipeline(context, { middlewares: MIDDLEWARES, terminal: dispatchOperation });
}
