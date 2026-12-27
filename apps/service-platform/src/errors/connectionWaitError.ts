import type { IErrorCode } from "@fundusstack/platform-sdk/core";

/**
 * What a query or transaction rejects with that got no connection of the
 * pool in time (`limitConnectionWait`): answered as `503`
 * `database_unavailable`.
 *
 * @param waitMs - How long it waited, in milliseconds.
 * @returns The error.
 */
export function connectionWaitError(waitMs: number): Error & { readonly code: IErrorCode } {
  return Object.assign(new Error(`No connection to the database came free within ${waitMs} ms.`), {
    code: "database_unavailable",
  } as const);
}
