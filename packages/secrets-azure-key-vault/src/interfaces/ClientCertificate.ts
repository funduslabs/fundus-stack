import type { KeyObject } from "node:crypto";

/**
 * A client certificate ready to sign client assertions.
 */
export interface ClientCertificate {
  /** The RSA private key. */
  readonly privateKey: KeyObject;
  /** Base64url SHA-1 thumbprint of the certificate (`x5t`). */
  readonly thumbprint: string;
  /** Base64url SHA-256 thumbprint of the certificate (`x5t#S256`). */
  readonly thumbprintSha256: string;
}
