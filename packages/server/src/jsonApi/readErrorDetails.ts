import type { FundusError } from "@fundusstack/core";
import type { ErrorDetails } from "./interfaces/ErrorDetails.ts";

/**
 * Reads the members of `FundusError.details` that shape the response
 * (`source`, `errors`, `headers`), the fields of its log entry (`log`), and ignores
 * everything else.
 */
export function readErrorDetails(error: FundusError): ErrorDetails {
  const details: ErrorDetails = error.details ?? {};
  return {
    ...(details.source ? { source: details.source } : {}),
    ...(Array.isArray(details.errors) ? { errors: details.errors } : {}),
    ...(details.headers ? { headers: details.headers } : {}),
    ...(details.log ? { log: details.log } : {}),
  };
}
