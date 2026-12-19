import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";

/**
 * What `DELETE /organization/customer-services/{id}` asks for.
 */
export interface IDeleteCustomerServiceArgs {
  /** Id of the customer service in the path. */
  readonly customerServiceId: string;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
  /** The writes of access that the deletion runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
