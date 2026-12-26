import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `conflict` of a `create` update whose relationship exists.
 *
 * @returns The error.
 */
export function relationshipConflictError(): IRequestError {
  return { code: "conflict", detail: "A relationship to create exists already; nothing was written." };
}
