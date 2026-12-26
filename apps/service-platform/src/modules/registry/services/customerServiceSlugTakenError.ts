import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * The `409` `customer_service_slug_taken` of a slug another customer
 * service of the organization has.
 *
 * @returns The error, pointing at the `slug` attribute.
 */
export function customerServiceSlugTakenError(): IRequestError {
  return {
    code: "customer_service_slug_taken",
    detail: "Another customer service of the organization has this slug.",
    source: { pointer: "/data/attributes/slug" },
  };
}
