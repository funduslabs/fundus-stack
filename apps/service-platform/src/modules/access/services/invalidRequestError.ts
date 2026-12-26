import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `400` `invalid_request` of a question SpiceDB cannot answer: an
 * unknown resource type, permission or relation.
 *
 * @param detail - What SpiceDB cannot answer.
 * @returns The error.
 */
export function invalidRequestError(detail: string): IRequestError {
  return { code: "invalid_request", detail };
}
