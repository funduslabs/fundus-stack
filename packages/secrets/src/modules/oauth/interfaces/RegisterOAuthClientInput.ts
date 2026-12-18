import type { OAuthTarget } from "./OAuthTarget.ts";

/**
 * What `registerClient` registers (RFC 7591).
 */
export interface RegisterOAuthClientInput {
  /** The discovered target. */
  readonly target: OAuthTarget;
  /** The tenant the client is for; its secret is bound to it. */
  readonly tenantId: string;
  /** The product's callback URLs. */
  readonly redirectUris: readonly string[];
  /** Name shown to people on the consent screen. */
  readonly clientName: string;
  /** Scopes the client may request; default the target's. */
  readonly scopes?: readonly string[];
  /** Cancels the registration. */
  readonly signal?: AbortSignal;
}
