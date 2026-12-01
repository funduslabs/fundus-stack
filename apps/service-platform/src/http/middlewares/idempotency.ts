import { createIdempotencyRouteMiddleware } from "@fundusstack/server";
import type { Middleware } from "nitro/h3";
import { readApplicationContext } from "../../readApplicationContext.ts";
import { idempotencyScopeOf } from "../idempotencyScopeOf.ts";
import { readRequestContext } from "../readRequestContext.ts";

/** The one `Idempotency-Key` middleware of the platform's routes. */
const IDEMPOTENCY = createIdempotencyRouteMiddleware({
  scopeOf: (event) => idempotencyScopeOf(readRequestContext(event)),
  retentionOf: (event) => readApplicationContext(event).config.durations.idempotencyKey,
  storeOf: (event) => readApplicationContext(event).idempotencyStore,
});

/**
 * Route middleware for every `POST` that creates something and documents
 * `Idempotency-Key`: a retry gets the stored response, `422` for another
 * request with the same key, `409` while the first still runs. Keys are
 * scoped by tenant, principal (or client address) and operation, and kept
 * for `durations.idempotencyKey`. Comes after `operationMiddleware` and
 * before `operationResponses`, so the written response is stored.
 */
export function idempotency(): Middleware {
  return IDEMPOTENCY;
}
