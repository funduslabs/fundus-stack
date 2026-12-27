import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `500` `internal` of a state the service never expects, such as an
 * organization without its owner role. The client sees only the general
 * detail; the reason is the cause, which is logged.
 *
 * @param reason - What went wrong, for the log.
 * @returns The error.
 */
export function internalError(reason: string): IRequestError {
  return { code: "internal", detail: "The request could not be completed.", cause: new Error(reason) };
}
