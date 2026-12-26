/** The arguments of `createCertificateAuthority`. */
export interface ICreateCertificateAuthorityArgs {
  /** The common name of the authority, e.g. `Fundus internal authority`. */
  readonly commonName: string;
  /** How long the certificate of the authority is valid, in milliseconds. */
  readonly validForMs: number;
  /** The time the certificate is valid from; now when absent. */
  readonly now?: Date;
}
