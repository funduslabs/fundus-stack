import type { RequestError } from "@fundusstack/server";

/**
 * The `409` `customer_service_slug_taken` of a slug another customer
 * service of the organization has.
 */
export function customerServiceSlugTakenError(): RequestError {
  return {
    code: "customer_service_slug_taken",
    detail: "Another customer service of the organization has this slug.",
    source: { pointer: "/data/attributes/slug" },
  };
}
