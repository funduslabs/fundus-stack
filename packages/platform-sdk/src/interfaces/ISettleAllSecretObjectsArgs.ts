/** Which bindings `secretBinder.settleAll` checks. */
export interface ISettleAllSecretObjectsArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** Bindings younger than this, in milliseconds, stay, since their object may just be being saved; one hour by default. */
  readonly minAgeMs?: number;
}
