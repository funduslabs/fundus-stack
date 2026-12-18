/**
 * The product resource an approval request is about, e.g. a registered MCP
 * server or a re-identification of a pseudonymised person.
 */
export interface IApprovalSubject {
  /** Resource type in the product's own words, e.g. `server` or `reidentification`. */
  readonly type: string;
  /** Globally unique id of the resource, e.g. `srv_01jh…`. */
  readonly id: string;
}
