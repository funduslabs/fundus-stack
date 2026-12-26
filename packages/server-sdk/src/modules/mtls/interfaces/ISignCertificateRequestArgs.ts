import type { IIssueCertificateArgs } from "./IIssueCertificateArgs.ts";

/**
 * The arguments of `signCertificateRequest`: those of `issueCertificate`
 * and the request. The authority decides the subject, names and usages;
 * those of the request are ignored.
 */
export interface ISignCertificateRequestArgs extends IIssueCertificateArgs {
  /** The PKCS #10 certificate request as PEM, signed with the key it asks a certificate for. */
  readonly request: string;
}
