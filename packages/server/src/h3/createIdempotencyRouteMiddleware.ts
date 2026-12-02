import { type H3Event, type Middleware, toResponse } from "h3";
import { fingerprintRequest } from "../idempotency/fingerprintRequest.ts";
import { readIdempotencyKeyHeader } from "../idempotency/readIdempotencyKeyHeader.ts";
import { runIdempotently } from "../idempotency/runIdempotently.ts";
import type { IdempotencyRouteMiddlewareInput } from "./interfaces/IdempotencyRouteMiddlewareInput.ts";
import { readRequestState } from "./readRequestState.ts";

/**
 * Creates the route middleware that makes retries of a creating `POST`
 * safe (`Idempotency-Key`, see `runIdempotently`): a retry gets the stored
 * response, `422` `idempotency_key_reused` for another request with the
 * same key, `409` `idempotency_key_in_use` while the first still runs.
 * Keys are scoped by `scopeOf` and the `operationId` of
 * `describeOperation`, which must come first.
 */
export function createIdempotencyRouteMiddleware(input: IdempotencyRouteMiddlewareInput): Middleware {
  return async (event, next) => {
    const key = readIdempotencyKeyHeader(event.req);
    if (key === undefined) return next();
    const state = readRequestState(event);
    return runIdempotently({
      store: input.storeOf(event),
      storeKey: `${input.scopeOf(event)}:${state.operationId}:${key}`,
      fingerprint: await fingerprintRequest(state.fields),
      retentionMs: input.retentionOf(event),
      ...(input.replay === undefined ? {} : { replay: input.replay }),
      run: () => runRoute(event, next),
    });
  };
}

/** Runs the rest of the route and turns its result into the response that is stored. */
async function runRoute(event: H3Event, next: () => unknown): Promise<Response> {
  const result = await next();
  if (result instanceof Error) throw result;
  return toResponse(result, event);
}
