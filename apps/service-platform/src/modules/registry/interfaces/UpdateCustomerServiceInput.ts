import type { CustomerServicesUpdateDocument } from "./CustomerServicesUpdateDocument.ts";

/**
 * What `PATCH /organization/customer-services/{id}` asks for.
 */
export interface UpdateCustomerServiceInput {
  /** Id of the customer service in the path. */
  readonly customerServiceId: string;
  /** The update document. */
  readonly document: CustomerServicesUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
