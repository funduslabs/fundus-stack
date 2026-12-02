/** The result of `Pseudonymizer.purgeTenant`. */
export interface TenantPurge {
  /**
   * Every key version the tenant may have, 1 up to the highest it used:
   * destroy each one the key store holds, then call `finishTenantPurge`.
   */
  readonly keyVersions: readonly number[];
}
