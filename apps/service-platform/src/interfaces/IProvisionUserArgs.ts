import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * A user that a first single sign-on creates (just-in-time provisioning).
 */
export interface IProvisionUserArgs {
  /** The caller's tenant transaction. */
  readonly transaction: ITenantTransaction;
  /** The verified address, lower case. */
  readonly email: string;
  /** The name the identity provider gave, or the local part of the address. */
  readonly displayName: string;
}
