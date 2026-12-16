/**
 * A private key made or read by this package. The key material is not
 * reachable from this object, so logging or serialising it never reveals
 * the key; only `revealPrivateKey` returns it, to store it encrypted or to
 * hand it to TLS.
 */
export interface IPrivateKey {
  /** The algorithm of the key. */
  readonly algorithm: "ECDSA P-256";
}
