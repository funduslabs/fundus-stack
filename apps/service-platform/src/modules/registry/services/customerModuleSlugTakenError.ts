import type { IRequestError } from "@fundusstack/server";

/**
 * The `409` `customer_module_slug_taken` of a slug another customer
 * module of the organization has.
 */
export function customerModuleSlugTakenError(): IRequestError {
  return {
    code: "customer_module_slug_taken",
    detail: "Another customer module of the organization has this slug.",
    source: { pointer: "/data/attributes/slug" },
  };
}
