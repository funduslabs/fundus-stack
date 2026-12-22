import type { IAddressCertificateAuthoritiesUpdateDocument } from "./IAddressCertificateAuthoritiesUpdateDocument.ts";

/**
 * What `PATCH /address-certificate-authorities/{id}` asks for.
 */
export interface IUpdateAddressCertificateAuthorityArgs {
  /** Id of the entry in the path. */
  readonly addressCertificateAuthorityId: string;
  /** The update document. */
  readonly document: IAddressCertificateAuthoritiesUpdateDocument;
  /** `If-Match`: the strong `ETag` the caller last saw. */
  readonly ifMatch: string;
}
