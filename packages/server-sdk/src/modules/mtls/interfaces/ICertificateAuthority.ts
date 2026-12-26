import type { IPrivateKey } from "./IPrivateKey.ts";

/** A certificate authority: its self-signed certificate and the key that signs what it issues. */
export interface ICertificateAuthority {
  /** The certificate of the authority as PEM; the one a server or client trusts. */
  readonly certificate: string;
  /** The key that signs the certificates of the authority. */
  readonly privateKey: IPrivateKey;
}
