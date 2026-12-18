import type { RequestError } from "@fundusstack/server";

/**
 * The `409` `conflict` of a `create` update whose relationship exists.
 *
 * @returns The error.
 */
export function relationshipConflictError(): RequestError {
  return { code: "conflict", detail: "A relationship to create exists already; nothing was written." };
}
