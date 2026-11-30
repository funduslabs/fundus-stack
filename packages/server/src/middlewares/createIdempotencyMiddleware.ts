import { FundusError } from "@fundusstack/core";
import type { IdempotencyRecord } from "../interfaces/IdempotencyRecord.ts";
import type { Middleware } from "../interfaces/Middleware.ts";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import { fingerprintRequest } from "./fingerprintRequest.ts";
import type { IdempotencyMiddlewareInput } from "./interfaces/IdempotencyMiddlewareInput.ts";
import { readIdempotencyKey } from "./readIdempotencyKey.ts";
import { replayResponse } from "./replayResponse.ts";

/**
 * Creates the middleware that makes retries of creating `POST`s safe. The
 * first request with an `Idempotency-Key` runs and its successful response
 * is stored for `retentionOf`; a retry gets the stored response. The same
 * key with a different request is `422` `idempotency_key_reused`; a retry
 * while the first still runs is `409` `idempotency_key_in_use`. Failed
 * requests are not stored, so they can be retried. Keys are scoped by
 * `scopeOf` and the operation.
 */
export function createIdempotencyMiddleware<TContext extends ServerRequestContext>(
  input: IdempotencyMiddlewareInput<TContext>,
): Middleware<TContext> {
  return async (context, next) => {
    const key = readIdempotencyKey(context);
    if (key === undefined) return next(context);
    const storeKey = `${input.scopeOf(context)}:${context.operation?.operationId}:${key}`;
    const fingerprint = await fingerprintRequest(context);
    const stored = await context.idempotencyStore.find(storeKey);
    if (stored !== undefined) return answerFromStore(stored, fingerprint);

    const expiresAt = Date.now() + input.retentionOf(context);
    await context.idempotencyStore.save(storeKey, { fingerprint, state: "processing", expiresAt });
    const response = await next(context).catch(async (error: unknown) => {
      await context.idempotencyStore.remove(storeKey);
      throw error;
    });
    if (response.status < 200 || response.status >= 300) {
      await context.idempotencyStore.remove(storeKey);
      return response;
    }
    await context.idempotencyStore.save(storeKey, {
      fingerprint,
      state: "completed",
      status: response.status,
      headers: [...response.headers],
      body: await response.clone().text(),
      expiresAt,
    });
    return response;
  };
}

/** Replays a completed response, or rejects a reused or still running key. */
function answerFromStore(stored: IdempotencyRecord, fingerprint: string): Response {
  if (stored.fingerprint !== fingerprint) {
    throw new FundusError(
      "idempotency_key_reused",
      "This Idempotency-Key was used for a different request.",
      {
        status: 422,
        details: { source: { header: "Idempotency-Key" } },
      },
    );
  }
  if (stored.state === "processing") {
    throw new FundusError("idempotency_key_in_use", "A request with this Idempotency-Key is still running.", {
      status: 409,
      details: { source: { header: "Idempotency-Key" } },
    });
  }
  return replayResponse(stored);
}
