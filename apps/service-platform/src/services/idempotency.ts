import { type IdempotentRequestInput, runIdempotentRequest, toHttpError } from "@fundusstack/server";
import type { H3Event, Middleware } from "nitro/h3";
import { readApplicationContext } from "./readApplicationContext.ts";
import { idempotencyScopeOf } from "./idempotencyScopeOf.ts";
import { readRequestContext } from "./readRequestContext.ts";

/** What both `Idempotency-Key` middlewares of the platform's routes share, but the scope of the caller. */
const SETTINGS = {
  retentionOf: (event: H3Event) => readApplicationContext(event).config.durations.idempotencyKey,
  storeOf: (event: H3Event) => readApplicationContext(event).idempotencyStore,
};

/**
 * The middleware of `runIdempotentRequest` with the given settings, scoped
 * to the caller of the request; a failure is answered with `toHttpError`.
 */
function idempotencyMiddleware(settings: Omit<IdempotentRequestInput, "scopeOf">): Middleware {
  return async (event, next) => {
    const context = readRequestContext(event);
    if (!context.isOk) return toHttpError(context.error);
    const scope = idempotencyScopeOf(context.value);
    const result = await runIdempotentRequest(event, next, { ...settings, scopeOf: () => scope });
    if (!result.isOk) return toHttpError(result.error);
    return result.value;
  };
}

const REPLAYING = idempotencyMiddleware(SETTINGS);
const WITHHOLDING = idempotencyMiddleware({ ...SETTINGS, replay: "conflict" });

/**
 * Route middleware for every `POST` that creates something and documents
 * `Idempotency-Key`: a retry gets the stored response, `422` for another
 * request with the same key, `409` while the first still runs. Keys are
 * scoped by tenant, principal (or client address) and operation, and kept
 * for `durations.idempotencyKey`. Comes after `operationMiddleware` and
 * before `operationResponses`, so the written response is stored. With
 * `replay: "conflict"`, for answers with a session cookie or a secret shown
 * once (ADR 0014 §6.3), no response is stored and a retry is `409`.
 */
export function idempotency(options: { readonly replay?: "response" | "conflict" } = {}): Middleware {
  return options.replay === "conflict" ? WITHHOLDING : REPLAYING;
}
