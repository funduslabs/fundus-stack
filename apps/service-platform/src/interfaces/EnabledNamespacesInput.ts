/**
 * The namespaces to look up for one tenant.
 */
export interface EnabledNamespacesInput {
  /** The tenant. */
  readonly tenantId: string;
  /** The namespaces asked about; one of no installed product is never enabled. */
  readonly namespaces: readonly string[];
}
