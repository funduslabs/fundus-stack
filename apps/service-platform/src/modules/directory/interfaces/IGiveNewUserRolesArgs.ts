import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ICreateUserArgs } from "./ICreateUserArgs.ts";

/**
 * A new user and the request whose `relationships.roles` it is given.
 */
export interface IGiveNewUserRolesArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The validated document and the writes of access. */
  readonly input: ICreateUserArgs;
  /** The new user. */
  readonly userId: string;
}
