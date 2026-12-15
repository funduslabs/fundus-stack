import { FundusError } from "@fundusstack/core";
import type { IdempotencyRecord } from "../interfaces/IdempotencyRecord.ts";
import type { IdempotentRunInput } from "./interfaces/IdempotentRunInput.ts";
import { replayResponse } from "./replayResponse.ts";

/**
 * Runs a request with an `Idempotency-Key` at most once. The first request
 * runs and its successful response is stored for `retentionMs`; a retry
 * gets the stored response. The same key with a different request is `422`
 * `idempotency_key_reused`; a retry while the first still runs is `409`
 * `idempotency_key_in_use`. Failed requests are not stored, so they can be
 * retried. With `replay: "conflict"` no response is kept, only that the
 * request was answered: a retry is `409` `conflict` (for answers with
 * credentials or secrets shown once).
 */
export async function runIdempotently(input: IdempotentRunInput): Promise<Response> {
  const { store, storeKey, fingerprint } = input;
  const expiresAt = Date.now() + input.retentionMs;
  const stored = await store.claim(storeKey, { fingerprint, state: "processing", expiresAt });
  if (stored !== undefined) return answerFromStore(stored, fingerprint);
  const response = await input.run().catch(async (error: unknown) => {
    await store.remove(storeKey);
    throw error;
  });
  if (response.status < 200 || response.status >= 300) {
    await store.remove(storeKey);
    return response;
  }
  if (input.replay === "conflict") {
    await store.save(storeKey, { fingerprint, state: "completed", withheld: true, expiresAt });
    return response;
  }
  await store.save(storeKey, {
    fingerprint,
    state: "completed",
    status: response.status,
    headers: [...response.headers],
    body: await response.clone().text(),
    expiresAt,
  });
  return response;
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
  if (stored.withheld === true) {
    throw new FundusError(
      "conflict",
      "This request was already answered, and its answer is not kept. Read the current state.",
      { status: 409, details: { source: { header: "Idempotency-Key" } } },
    );
  }
  return replayResponse(stored);
}
