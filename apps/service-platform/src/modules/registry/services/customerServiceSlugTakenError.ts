import { FundusError } from "@fundusstack/core";

/**
 * The `409` `customer_service_slug_taken` of a slug another customer
 * service of the organization has.
 */
export function customerServiceSlugTakenError(): FundusError {
  return new FundusError(
    "customer_service_slug_taken",
    "Another customer service of the organization has this slug.",
    { status: 409, details: { source: { pointer: "/data/attributes/slug" } } },
  );
}
