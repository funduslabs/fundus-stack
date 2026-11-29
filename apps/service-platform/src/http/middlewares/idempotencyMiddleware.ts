import { FundusError } from "@fundusstack/core";
import type { IdempotencyRecord } from "../../shared/interfaces/IdempotencyRecord.ts";
import type { Middleware } from "../interfaces/Middleware.ts";
import { fingerprintRequest } from "./fingerprintRequest.ts";
import { readIdempotencyKey } from "./readIdempotencyKey.ts";
import { replayResponse } from "./replayResponse.ts";

/**
 * Makes retries of creating `POST`s safe. The first request with an
 * `Idempotency-Key` runs and its successful response is stored for
 * `platform.durations.idempotencyKey`; a retry gets the stored response.
 * The same key with a different request is `422`
 * `idempotency_key_reused`; a retry while the first still runs is `409`
 * `idempotency_key_in_use`. Failed requests are not stored, so they can be
 * retried. Keys are scoped by tenant, principal (or, for public
 * operations, client address) and operation.
 */
export const idempotencyMiddleware: Middleware = async (context, next) => {
  const key = readIdempotencyKey(context);
  if (key === undefined) return next(context);
  const caller = context.principal?.id ?? `client:${context.clientAddress}`;
  const storeKey = `${context.tenant?.id ?? "base"}:${caller}:${context.operation?.operationId}:${key}`;
  const fingerprint = await fingerprintRequest(context);
  const stored = await context.idempotencyStore.find(storeKey);
  if (stored !== undefined) return answerFromStore(stored, fingerprint);

  const expiresAt = Date.now() + context.config.durations.idempotencyKey;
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
