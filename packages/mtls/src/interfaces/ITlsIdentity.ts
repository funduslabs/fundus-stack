import type { SecureContext } from "node:tls";

/**
 * The TLS identity of a service: its certificate and private key and the
 * authority it trusts for its peers, read from files and read again when
 * they change. The private key is not reachable from this object, so
 * logging or serialising it never reveals the key.
 */
export interface ITlsIdentity {
  /** The version of the files: it grows by one with every change that was read. */
  readonly version: () => number;
  /** The certificate as PEM. */
  readonly certificate: () => string;
  /** When the certificate stops being valid. */
  readonly expiresAt: () => Date;
  /** The secure context of the current files, for a server or a client. */
  readonly secureContext: () => SecureContext;
}
