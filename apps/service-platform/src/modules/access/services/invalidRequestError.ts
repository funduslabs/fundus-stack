import { FundusError } from "@fundusstack/core";

/**
 * The `400` `invalid_request` of a question SpiceDB cannot answer: an
 * unknown resource type, permission or relation.
 */
export function invalidRequestError(detail: string): FundusError {
  return new FundusError("invalid_request", detail, { status: 400 });
}
