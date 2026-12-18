import type { RequestError } from "@fundusstack/server";

/**
 * The `400` `invalid_request` of a question SpiceDB cannot answer: an
 * unknown resource type, permission or relation.
 *
 * @param detail - What SpiceDB cannot answer.
 * @returns The error.
 */
export function invalidRequestError(detail: string): RequestError {
  return { code: "invalid_request", detail };
}
