import type { ListCustomerServicesQuery } from "./ListCustomerServicesQuery.ts";

/**
 * What `listCustomerServicesHandler` reads from the request.
 */
export interface ListCustomerServicesRequest {
  /** The validated query parameters. */
  readonly query: ListCustomerServicesQuery;
}
