import type { X509Certificate } from "@peculiar/x509";
import type { IIssueCertificateArgs } from "./IIssueCertificateArgs.ts";

/** The arguments of `endEntityExtensionsOf`. */
export interface IEndEntityExtensionsOfArgs {
  /** The arguments of the issue. */
  readonly args: IIssueCertificateArgs;
  /** The certificate of the authority. */
  readonly issuer: X509Certificate;
  /** The public key of the new certificate. */
  readonly publicKey: CryptoKey;
}
