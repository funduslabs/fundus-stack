import type { JWK } from "jose";

/**
 * A credential to create for a service account.
 */
export interface ICreateServiceAccountCredentialArgs {
  /** The service account of the path. */
  readonly serviceAccountId: string;
  /** `secret` or `key`. */
  readonly kind: "secret" | "key";
  /** Name of the credential. */
  readonly name: string;
  /** The public key of a `key`. */
  readonly publicKey: JWK | undefined;
}
