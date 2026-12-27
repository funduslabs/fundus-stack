/** What `agentFor` of the tenant transport needs. */
export interface IAgentForArgs {
  /** The tenant whose client certificate the agent presents. */
  readonly tenantId: string;
  /** The authority (PEM) that issued the server's certificate; without it, a public authority. */
  readonly authority?: string;
  /** Ends the wait for the address guard, such as when the client goes away. */
  readonly signal?: AbortSignal;
}
