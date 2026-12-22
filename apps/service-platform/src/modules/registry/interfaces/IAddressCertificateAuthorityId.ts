/**
 * Names one certificate authority of an address of a service.
 */
export interface IAddressCertificateAuthorityId {
  /** Slug of the service that registered it. */
  readonly service: string;
  /** Id of the entry. */
  readonly addressCertificateAuthorityId: string;
}
