import type { OAuthClientCredentials } from "./OAuthClientCredentials.ts";

/**
 * A stored client whose secret to move to the active key, for `reEncryptClientSecret`.
 */
export interface ReEncryptClientSecretInput {
  /** The stored client. */
  readonly client: OAuthClientCredentials;
  /** The tenant its secret is bound to. */
  readonly tenantId: string;
}
