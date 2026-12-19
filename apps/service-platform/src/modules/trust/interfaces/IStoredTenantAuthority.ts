/** The row of a tenant's authority as it is stored: the private key encrypted. */
export interface IStoredTenantAuthority {
  /** The tenant. */
  readonly tenantId: string;
  /** The certificate as PEM. */
  readonly certificate: string;
  /** The encrypted private key. */
  readonly privateKey: string;
}
