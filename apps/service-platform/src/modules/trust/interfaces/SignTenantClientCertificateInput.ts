/** What `signTenantClientCertificate` signs. */
export interface SignTenantClientCertificateInput {
  /** The tenant whose authority signs. */
  readonly tenantId: string;
  /** The PKCS #10 certificate request of the gateway, as PEM. */
  readonly request: string;
}
