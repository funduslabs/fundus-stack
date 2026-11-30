import { FundusError } from "@fundusstack/core";

/**
 * The `409` `conflict` of a `create` update whose relationship exists.
 */
export function relationshipConflictError(): FundusError {
  return new FundusError("conflict", "A relationship to create exists already; nothing was written.", {
    status: 409,
  });
}
