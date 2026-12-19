/**
 * The tenant of `platform.setup` and the address it gets.
 */
export interface IApplySetupAddressArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** `platform.setup.address`. */
  readonly host: string;
}
