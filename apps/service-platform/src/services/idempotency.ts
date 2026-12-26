import {
  type IRunIdempotentRequestArgs,
  runIdempotentRequest,
  toHttpError,
} from "@fundusstack/server-sdk/http";
import type { Middleware } from "nitro/h3";
import { useIdempotencyStore } from "../clients/useIdempotencyStore.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { idempotencyScopeOf } from "./idempotencyScopeOf.ts";
import { readRequestContext } from "./readRequestContext.ts";
import type { IIdempotencyArgs } from "../interfaces/IIdempotencyArgs.ts";

/** What both `Idempotency-Key` middlewares of the platform's routes share, but the scope of the caller. */
const SETTINGS = {
  retentionOf: () => usePlatformConfig().durations.idempotencyKey,
  storeOf: () => useIdempotencyStore(),
} as const;

/**
 * The middleware of `runIdempotentRequest` with the given settings, scoped
 * to the caller of the request; a failure is answered with `toHttpError`.
 */
function idempotencyMiddleware(
  settings: Omit<IRunIdempotentRequestArgs, "scopeOf" | "fingerprintKeyOf">,
  fingerprintKeyOf: IIdempotencyArgs["fingerprintKeyOf"],
): Middleware {
  return async (event, next) => {
    const context = readRequestContext(event);
    if (!context.isOk) return toHttpError(context.error);
    const scope = idempotencyScopeOf(context.value);
    const result = await runIdempotentRequest(event, next, {
      ...settings,
      scopeOf: () => scope,
      ...(fingerprintKeyOf === undefined ? {} : { fingerprintKeyOf: () => fingerprintKeyOf(context.value) }),
    });
    if (!result.isOk) return toHttpError(result.error);
    return result.value;
  };
}

/**
 * Route middleware for every `POST` that creates something and documents
 * `Idempotency-Key`: a retry gets the stored response, `422` for another
 * request with the same key, `409` while the first still runs. Keys are
 * scoped by tenant, principal (or client address) and operation, and kept
 * for `durations.idempotencyKey`. Comes after `operationMiddleware` and
 * before `operationResponses`, so the written response is stored. With
 * `replay: "conflict"`, for answers with a session cookie or a secret shown
 * once, no response is stored and a retry is `409`. With `fingerprintKeyOf`,
 * for bodies that carry a secret, the stored fingerprint is an HMAC.
 *
 * @param options - Whether a retry gets the stored response (default) or `409`, and the key of the fingerprint.
 * @returns The route middleware.
 */
export function idempotency(options: IIdempotencyArgs = {}): Middleware {
  return idempotencyMiddleware(
    options.replay === "conflict" ? { ...SETTINGS, replay: "conflict" } : SETTINGS,
    options.fingerprintKeyOf,
  );
}
