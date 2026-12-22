/** Who uses the secret store of which tenant. */
export interface SecretStoreAccess {
  /** The alias of the principal. */
  readonly principal: string;
  /** The alias of the tenant. */
  readonly tenant: string;
}
