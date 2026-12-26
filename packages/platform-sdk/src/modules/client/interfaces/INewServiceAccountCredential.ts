import type { components } from "../../../generated/v1.ts";

/** What `serviceAccounts.credentials.create` takes. */
export interface INewServiceAccountCredential {
  /** The service account that holds the credential. */
  readonly serviceAccountId: string;
  /** Unique among the account's credentials that are not revoked, 1 to 120 characters. */
  readonly name: string;
  /** `secret` (the default) for a client secret, `key` for a public key. */
  readonly kind?: "secret" | "key";
  /** The public key of a `key`, as a JWK; not allowed for a `secret`. */
  readonly publicKey?: components["schemas"]["PublicJwk"];
}
