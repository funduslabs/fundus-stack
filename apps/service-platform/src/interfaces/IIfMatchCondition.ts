/**
 * The `If-Match` a client may send to a `DELETE` that ends access (policy 08
 * § 8.10 (4)): checked when sent, nothing to check without it.
 */
export interface IIfMatchCondition {
  /** The `If-Match` header as sent, if it was. */
  readonly ifMatch?: string | undefined;
}
