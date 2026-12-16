import type { Agent } from "node:https";

/**
 * How the gateway reaches the servers of a tenant, such as its customer
 * services: with a client certificate of the tenant's authority, over
 * connections that carry that tenant's certificate alone.
 */
export interface TenantTransport {
  /**
   * The agent for a server of the tenant whose certificate the authority
   * (PEM) issued, or, without one, a public authority, for the way out,
   * whose connections are apart from those of the customer services.
   * Resolves at once while the tenant's certificate is valid; fails with
   * `502` when there is none and none can be had.
   */
  readonly agentFor: (input: { readonly tenantId: string; readonly authority?: string }) => Promise<Agent>;
}
