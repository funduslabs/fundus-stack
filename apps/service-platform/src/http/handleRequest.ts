import {
  accessLogMiddleware,
  createDispatcher,
  createIdempotencyMiddleware,
  createRequestContext,
  errorMiddleware,
  type Middleware,
  requestIdMiddleware,
  routeNotFoundMiddleware,
  runPipeline,
  systemEndpointsMiddleware,
  type ValidatedHandler,
} from "@fundusstack/server";
import { operationHandlers } from "../operationHandlers.ts";
import type { ApplicationContext } from "../shared/interfaces/ApplicationContext.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
import { oauthValidationError } from "./dispatcher/oauthValidationError.ts";
import { authenticationMiddleware } from "./middlewares/authenticationMiddleware.ts";
import { proxyMiddleware } from "./middlewares/proxyMiddleware.ts";
import { rateLimitMiddleware } from "./middlewares/rateLimitMiddleware.ts";
import { resolveTenantMiddleware } from "./middlewares/resolveTenantMiddleware.ts";

/**
 * Makes retries of creating `POST`s safe: keys are scoped by tenant,
 * principal (or, for public operations, client address) and operation, and
 * kept for `platform.durations.idempotencyKey`.
 */
const idempotencyMiddleware = createIdempotencyMiddleware<RequestContext>({
  scopeOf: (context) =>
    `${context.tenant?.id ?? "base"}:${context.principal?.id ?? `client:${context.clientAddress}`}`,
  retentionOf: (context) => context.config.durations.idempotencyKey,
});

/**
 * The middlewares around the dispatcher, outermost first (ADR G-0013 §2.4):
 * requests to `/api/<slug>/…` of products go to the proxy, which runs its
 * own chain; tenant, authentication, rate limits and `Idempotency-Key` run
 * only for operations of the API document.
 */
const MIDDLEWARES: readonly Middleware<RequestContext>[] = [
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
 * The innermost step: validates the input, calls the handler of the
 * operation and writes the result, with the OAuth error codes the RFCs
 * prescribe for bodies that do not match the document.
 */
const dispatchOperation = createDispatcher<RequestContext>({
  handlers: operationHandlers as unknown as Readonly<Record<string, ValidatedHandler<RequestContext>>>,
  bodyValidationError: oauthValidationError,
});

/**
 * Answers one HTTP request of the service: creates the request context and
 * runs it through the middlewares into the dispatcher.
 */
export function handleRequest(application: ApplicationContext, request: Request): Promise<Response> {
  const context: RequestContext = createRequestContext(application, request);
  return runPipeline(context, { middlewares: MIDDLEWARES, terminal: dispatchOperation });
}
