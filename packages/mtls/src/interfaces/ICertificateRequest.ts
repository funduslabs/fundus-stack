import type { IPrivateKey } from "./IPrivateKey.ts";

/** A certificate request and the private key it was made for, which stays with its maker. */
export interface ICertificateRequest {
  /** The PKCS #10 request as PEM, to send to the authority. */
  readonly request: string;
  /** The private key; never sent anywhere. */
  readonly privateKey: IPrivateKey;
}
