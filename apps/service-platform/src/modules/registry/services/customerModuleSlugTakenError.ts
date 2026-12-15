import { FundusError } from "@fundusstack/core";

/**
 * The `409` `customer_module_slug_taken` of a slug another customer
 * module of the organization has.
 */
export function customerModuleSlugTakenError(): FundusError {
  return new FundusError(
    "customer_module_slug_taken",
    "Another customer module of the organization has this slug.",
    { status: 409, details: { source: { pointer: "/data/attributes/slug" } } },
  );
}
