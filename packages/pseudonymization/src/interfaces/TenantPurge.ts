/** The result of `Pseudonymizer.purgeTenant`. */
export interface TenantPurge {
  /** Every key version the tenant used; destroy them in the key store now. */
  readonly keyVersions: readonly number[];
}
