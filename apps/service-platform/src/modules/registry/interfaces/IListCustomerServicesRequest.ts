import type { IListCustomerServicesQuery } from "./IListCustomerServicesQuery.ts";

/**
 * What `listCustomerServicesHandler` reads from the request.
 */
export interface IListCustomerServicesRequest {
  /** The validated query parameters. */
  readonly query: IListCustomerServicesQuery;
}
