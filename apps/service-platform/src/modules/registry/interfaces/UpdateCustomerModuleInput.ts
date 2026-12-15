import type { CustomerModulesUpdateDocument } from "./CustomerModulesUpdateDocument.ts";

/**
 * What `PATCH /organization/customer-modules/{id}` asks for.
 */
export interface UpdateCustomerModuleInput {
  /** Id of the customer module in the path. */
  readonly customerModuleId: string;
  /** The update document. */
  readonly document: CustomerModulesUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
