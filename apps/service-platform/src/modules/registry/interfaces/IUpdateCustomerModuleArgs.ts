import type { ICustomerModulesUpdateDocument } from "./ICustomerModulesUpdateDocument.ts";

/**
 * What `PATCH /organization/customer-modules/{id}` asks for.
 */
export interface IUpdateCustomerModuleArgs {
  /** Id of the customer module in the path. */
  readonly customerModuleId: string;
  /** The update document. */
  readonly document: ICustomerModulesUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
