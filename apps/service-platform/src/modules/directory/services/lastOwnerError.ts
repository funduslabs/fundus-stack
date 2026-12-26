import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `last_owner` of a change after which the organization would
 * have no active owner.
 *
 * @param pointer - The JSON pointer of the refused part of the document, if any.
 * @returns The error.
 */
export function lastOwnerError(pointer?: string): IRequestError {
  return {
    code: "last_owner",
    detail: "The organization must keep an active owner.",
    ...(pointer === undefined ? {} : { source: { pointer } }),
  };
}
