import { FundusError } from "@fundusstack/core";

/** The error for a connection to a forbidden address; `host` is the name or address asked for. */
export function forbiddenAddressError(host: string): FundusError {
  return new FundusError("outbound_address_forbidden", `The address of ${host} must not be reached.`, {
    status: 502,
    details: { host },
  });
}
