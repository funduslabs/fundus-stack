/** The filters of `GET /secret-bindings`; the values of one match any of them. */
export interface ISecretBindingFilter {
  /** Ids of secrets. */
  readonly secret?: readonly string[];
  /** Service accounts: the slug of a service of the installation, or the id of a customer service's account. */
  readonly consumer?: readonly string[];
  /** Objects of the service, such as `mcp_gateway/server:123`. */
  readonly object?: readonly string[];
}
