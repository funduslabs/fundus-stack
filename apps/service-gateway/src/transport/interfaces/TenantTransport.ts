import type { Agent } from "node:https";

/**
 * How the gateway reaches the servers of a tenant, such as its customer
 * services: with a client certificate of the tenant's authority, over
 * connections that carry that tenant's certificate alone, each opened only
 * to an address the address guard allows (policy § 9.5 (6)).
 */
export interface TenantTransport {
  /**
   * The agent for a server of the tenant whose certificate the authority
   * (PEM) issued, or, without one, a public authority, for the way out,
   * whose connections are apart from those of the customer services.
   * Every connection of the agent is checked by the address guard on the
   * address it dials, after the name is resolved, so DNS rebinding cannot
   * slip past it. Resolves at once while the tenant's certificate is valid;
   * fails with `502` when there is none and none can be had, and when the
   * gateway has no address guard (no `gateway.wayOut`) or it is not ready.
   */
  readonly agentFor: (input: {
    readonly tenantId: string;
    readonly authority?: string;
    /** Ends the wait for the address guard, such as when the client goes away. */
    readonly signal?: AbortSignal;
  }) => Promise<Agent>;
}
