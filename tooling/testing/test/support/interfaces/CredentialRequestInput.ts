import type { FakePlatform } from "../../../src/index.ts";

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
