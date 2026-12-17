import type { CustomerService } from "../../../interfaces/CustomerService.ts";

/**
 * How a change of a customer service ended inside its transaction: done, or
 * the service is missing or not visible (`404`, thrown after it).
 */
export type CustomerServiceChange =
  | { readonly kind: "done"; readonly customerService: CustomerService }
  | { readonly kind: "not_found" };
