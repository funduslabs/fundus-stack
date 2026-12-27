import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { IIdempotencyRecord } from "../interfaces/IIdempotencyRecord.ts";
import type { IRunIdempotentlyArgs } from "../interfaces/IRunIdempotentlyArgs.ts";
import { replayResponse } from "./replayResponse.ts";

/**
 * Runs a request with an `Idempotency-Key` at most once. The first request
 * runs and its successful response is stored for `retentionMs`; a retry
 * gets the stored response. The same key with a different request is `422`
 * `idempotency_key_reused`; a retry while the first still runs is `409`
 * `idempotency_key_in_use`. Failed requests are not stored, so they can be
 * retried. With `replay: "conflict"` no response is kept, only that the
 * request was answered: a retry is `409` `conflict` (for answers with
 * credentials or secrets shown once). When `run` rejects, the caller
 * removes the claim of the key.
 *
 * @param input - The store, key, fingerprint and the run of the request.
 * @returns The response, or the refusal of a retry.
 */
export async function runIdempotently(
  input: IRunIdempotentlyArgs,
): Promise<IResult<Response | Error, IRequestError>> {
  const { store, storeKey, fingerprint } = input;
  const expiresAt = Date.now() + input.retentionMs;
  const stored = await store.claim(storeKey, { fingerprint, state: "processing", expiresAt });
  if (!stored.isOk) return stored;
  if (stored.value !== undefined) return answerFromStore(stored.value, fingerprint);
  const response = await input.run();
  if (response instanceof Error || response.status < 200 || response.status >= 300) {
    await store.remove(storeKey);
    return ok(response);
  }
  if (input.replay === "conflict") {
    await store.save(storeKey, { fingerprint, state: "completed", isWithheld: true, expiresAt });
    return ok(response);
  }
  await store.save(storeKey, {
    fingerprint,
    state: "completed",
    status: response.status,
    headers: [...response.headers],
    body: await response.clone().text(),
    expiresAt,
  });
  return ok(response);
}

/** Replays a completed response, or rejects a reused or still running key. */
function answerFromStore(stored: IIdempotencyRecord, fingerprint: string): IResult<Response, IRequestError> {
  const source = { header: "Idempotency-Key" };
  if (stored.fingerprint !== fingerprint) {
    return err({
      code: "idempotency_key_reused",
      detail: "This Idempotency-Key was used for a different request.",
      source,
    });
  }
  if (stored.state === "processing") {
    return err({
      code: "idempotency_key_in_use",
      detail: "A request with this Idempotency-Key is still running.",
      source,
    });
  }
  if (stored.isWithheld === true) {
    return err({
      code: "conflict",
      detail: "This request was already answered, and its answer is not kept. Read the current state.",
      source,
    });
  }
  return ok(replayResponse(stored));
}
