import { FundusError } from "@fundusstack/core";

/** The error for a successful answer whose body is not what the operation documents. */
export function malformedAnswer(service: string, operation: string): FundusError {
  return new FundusError("internal", `The ${service} answered ${operation} with an unexpected body.`, {
    status: 502,
  });
}
