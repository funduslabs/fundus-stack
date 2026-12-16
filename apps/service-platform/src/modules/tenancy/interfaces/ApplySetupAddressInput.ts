/**
 * The tenant of `platform.setup` and the address it gets.
 */
export interface ApplySetupAddressInput {
  /** The tenant. */
  readonly tenantId: string;
  /** `platform.setup.address`. */
  readonly host: string;
}
