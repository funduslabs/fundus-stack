import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type H3Event, onError, toResponse } from "h3";
import { fingerprintRequest } from "./fingerprintRequest.ts";
import { readIdempotencyKeyHeader } from "./readIdempotencyKeyHeader.ts";
import { runIdempotently } from "./runIdempotently.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { IRunIdempotentRequestArgs } from "../interfaces/IRunIdempotentRequestArgs.ts";
import { readRequestText } from "./readRequestText.ts";
import { findRequestState } from "./findRequestState.ts";

/**
 * Makes retries of a creating `POST` safe (`Idempotency-Key`, see
 * `runIdempotently`): a retry gets the stored response. A service runs it in
 * a route middleware after `describeOperation` and throws a failure with
 * `toHttpError`. Keys are scoped by `scopeOf` and the `operationId` of
 * `describeOperation`. When the rest of the route throws, the claim of the
 * key is removed and the error passes on.
 *
 * @param event - The event of the request.
 * @param next - The rest of the route.
 * @param input - The store, scope, retention and replay of the service.
 * @returns The result of the route or the stored response, or
 *   `idempotency_key_reused` (`422`) for another request with the same key,
 *   `idempotency_key_in_use` (`409`) while the first still runs, or
 *   `request_too_large` (`413`), before anything is stored, above the limit of the operation.
 */
export async function runIdempotentRequest(
  event: H3Event,
  next: () => unknown,
  input: IRunIdempotentRequestArgs,
): Promise<IResult<unknown, IRequestError>> {
  const key = readIdempotencyKeyHeader(event.req);
  if (key === undefined) return ok(await next());
  const state = findRequestState(event);
  if (state === undefined) {
    return err({ code: "internal", detail: "The request fields middleware did not run for this request." });
  }
  const fingerprintKey = await input.fingerprintKeyOf?.(event);
  if (fingerprintKey?.isOk === false) return fingerprintKey;
  const body = await readRequestText(event, { shouldKeepBody: true });
  if (!body.isOk) return body;
  const store = input.storeOf(event);
  const storeKey = `${input.scopeOf(event)}:${state.operationId}:${key}`;
  const releaseOnError = onError(async () => {
    await store.remove(storeKey);
  });
  return runIdempotently({
    store,
    storeKey,
    fingerprint: fingerprintRequest({ ...state.fields, body: body.value }, fingerprintKey?.value),
    retentionMs: input.retentionOf(event),
    ...(input.replay === undefined ? {} : { replay: input.replay }),
    run: async () => {
      const result = await releaseOnError(event, next);
      // A returned error is answered by the error handler, like a thrown one.
      return result instanceof Error ? result : toResponse(result, event);
    },
  });
}
