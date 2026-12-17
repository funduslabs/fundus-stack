/** The stored address of a tenant. */
export interface TenantAddress {
  readonly address: "tenant";
  readonly tenantId: string;
  /** Whether an operator suspended the tenant: its address then answers `403`. */
  readonly isSuspended: boolean;
}
