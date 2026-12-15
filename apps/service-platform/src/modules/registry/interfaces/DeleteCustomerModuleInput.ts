/**
 * What `DELETE /organization/customer-modules/{id}` asks for.
 */
export interface DeleteCustomerModuleInput {
  /** Id of the customer module in the path. */
  readonly customerModuleId: string;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
