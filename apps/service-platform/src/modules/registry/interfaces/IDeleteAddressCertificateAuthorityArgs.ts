/**
 * What `DELETE /address-certificate-authorities/{id}` asks for.
 */
export interface IDeleteAddressCertificateAuthorityArgs {
  /** Id of the entry in the path. */
  readonly addressCertificateAuthorityId: string;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
