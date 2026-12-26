import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * Refuses (`422` with `source.pointer`) an end date of a demo that is not in
 * the future.
 *
 * @param expiresAt - The end date of the request.
 * @returns Nothing, or the `422`.
 */
export function assertFutureExpiry(expiresAt: string): IResult<void, IRequestError> {
  if (Date.parse(expiresAt) > Date.now()) return ok(undefined);
  return err({
    code: "validation_failed",
    detail: "expiresAt has to be in the future.",
    source: { pointer: "/data/attributes/expiresAt" },
  });
}
