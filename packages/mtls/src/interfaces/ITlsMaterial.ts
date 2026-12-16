import type { SecureContext } from "node:tls";

/** What the TLS files of an identity hold, read and checked. */
export interface ITlsMaterial {
  /** The certificate chain as PEM. */
  readonly certificate: string;
  /** The private key as PEM; never logged. */
  readonly privateKey: string;
  /** The trusted authorities, one PEM block each. */
  readonly authorities: readonly string[];
  /** When the certificate stops being valid. */
  readonly expiresAt: Date;
  /** The secure context of these files. */
  readonly secureContext: SecureContext;
  /** Size and modification time of the files, to notice a change. */
  readonly stamp: string;
}
