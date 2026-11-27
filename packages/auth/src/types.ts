/** An authenticated party: a human user or a machine (API key, service account). */
export interface Principal {
  id: string;
  kind: "user" | "service";
  /** Every principal belongs to exactly one tenant (organisation). */
  tenantId: string;
  email?: string;
  displayName?: string;
  /** Role names, resolved to permissions by a {@link Policy}. */
  roles: readonly string[];
}

export interface Session {
  id: string;
  principal: Principal;
  /** Which login method created the session, e.g. `password` or an SSO method id. */
  authMethod: string;
  issuedAt: string;
  expiresAt: string;
}
