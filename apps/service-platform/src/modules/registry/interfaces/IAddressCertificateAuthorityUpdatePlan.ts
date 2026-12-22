import type { IAddressCertificateAuthorityChanges } from "./IAddressCertificateAuthorityChanges.ts";

/**
 * What an update document changes on the certificate authority of an address.
 */
export interface IAddressCertificateAuthorityUpdatePlan {
  /** The columns to set. */
  readonly changes: IAddressCertificateAuthorityChanges;
  /** Names of the changed attributes, for `platform.address_certificate_authority.updated`. */
  readonly changed: readonly string[];
}
