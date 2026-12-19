import { FundusError } from "@fundusstack/core";

/** `invalid_secret_reference` with a message. */
export function malformedReference(message: string): FundusError {
  return new FundusError("invalid_secret_reference", message, { status: 400 });
}
