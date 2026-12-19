/**
 * A customer service whose manifest is due, as the manifest worker of this
 * replica claimed it.
 */
export interface IClaimedManifest {
  /** The tenant. */
  readonly tenantId: string;
  /** Id of the customer service. */
  readonly id: string;
  /** Its slug. */
  readonly slug: string;
  /** Its URL when it was claimed; a reading of an older URL is not recorded. */
  readonly url: string;
  /** Its server's certificate authority when it was claimed; likewise. */
  readonly certificateAuthority: string;
}
