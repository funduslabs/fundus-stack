import type { PlatformApi } from "./PlatformApi.ts";

/** Input of `requestProductCredential`. */
export interface CredentialRequestInput {
  /** The client of the platform's base URL. */
  readonly api: PlatformApi;
  /** The product slug, the `client_id`. */
  readonly productSlug: string;
  /** The product's client secret. */
  readonly clientSecret: string;
  /** The tenant the credential is for. */
  readonly tenantId: string;
}
