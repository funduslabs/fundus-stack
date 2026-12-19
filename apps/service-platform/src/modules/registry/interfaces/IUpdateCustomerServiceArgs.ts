import type { ICustomerServicesUpdateDocument } from "./ICustomerServicesUpdateDocument.ts";

/**
 * What `PATCH /organization/customer-services/{id}` asks for.
 */
export interface IUpdateCustomerServiceArgs {
  /** Id of the customer service in the path. */
  readonly customerServiceId: string;
  /** The update document. */
  readonly document: ICustomerServicesUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
