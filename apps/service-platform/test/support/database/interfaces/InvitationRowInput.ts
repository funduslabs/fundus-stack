/**
 * An invitation row, as `POST /organization/invitations` will write it.
 */
export interface InvitationRowInput {
  /** Connection URL of the application role. */
  readonly url: string;
  /** Tenant of the invitation. */
  readonly tenantId: string;
  /** The invited address. */
  readonly email: string;
  /** The token of the invitation link (stored as its SHA-256). */
  readonly token: string;
  /** Built-in roles given on acceptance, e.g. `owner`. */
  readonly roles: readonly string[];
}
