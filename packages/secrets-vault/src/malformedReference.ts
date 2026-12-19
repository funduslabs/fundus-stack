import { FundusError } from "@fundusstack/core";

/**
 * `invalid_secret_reference` with a message.
 *
 * @param message - What is wrong with the reference, without any secret value.
 * @returns The error, with HTTP status 400.
 */
export function malformedReference(message: string): FundusError {
  return new FundusError("invalid_secret_reference", message, { status: 400 });
}
