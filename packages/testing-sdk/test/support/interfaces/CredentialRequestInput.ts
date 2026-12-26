import type { IFakePlatform } from "@fundusstack/testing-sdk/fakes";

/**
 * Input of `requestProductCredential`.
 */
export interface CredentialRequestInput {
  /** The fake platform. */
  readonly fakePlatform: IFakePlatform;
  /** The product's client secret. */
  readonly clientSecret: string;
  /** The tenant of the credential. */
  readonly tenantId: string;
}
