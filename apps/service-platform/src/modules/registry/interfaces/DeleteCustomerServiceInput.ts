/**
 * What `DELETE /organization/customer-services/{id}` asks for.
 */
export interface DeleteCustomerServiceInput {
  /** Id of the customer service in the path. */
  readonly customerServiceId: string;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
