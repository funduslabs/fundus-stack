import { FundusError } from "@fundusstack/core";

/**
 * The `409` `conflict` of a service account that belongs to another customer
 * service of the organization.
 */
export function customerServiceAccountTakenError(): FundusError {
  return new FundusError("conflict", "The service account belongs to another customer service.", {
    status: 409,
    details: { source: { pointer: "/data/relationships/serviceAccount" } },
  });
}
