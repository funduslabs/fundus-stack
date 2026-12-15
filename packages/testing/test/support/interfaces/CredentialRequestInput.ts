import type { FakePlatform } from "@fundusstack/testing";

/**
 * Input of `requestProductCredential`.
 */
export interface CredentialRequestInput {
  /** The fake platform. */
  readonly fakePlatform: FakePlatform;
  /** The product's client secret. */
  readonly clientSecret: string;
  /** The tenant of the credential. */
  readonly tenantId: string;
}
