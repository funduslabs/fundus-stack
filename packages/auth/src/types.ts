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

/** A tenant user's browser session at the platform. Service accounts use tokens. */
export interface Session {
  id: string;
  /** Sessions are for tenant users only. */
  principal: Principal & { kind: "user" };
  /** `email-code`; SSO values are defined by the connector contract. */
  authMethod: string;
  /** An authenticator or recovery code was verified in this session. */
  mfa: boolean;
  /** Last time a factor was proved: the sign-in or a reauthentication. */
  authenticatedAt: string;
  issuedAt: string;
  expiresAt: string;
}
