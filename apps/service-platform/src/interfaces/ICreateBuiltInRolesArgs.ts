import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * Where the built-in roles of a new organization are created.
 */
export interface ICreateBuiltInRolesArgs {
  /** The transaction that creates the organization. */
  readonly transaction: ITenantTransaction;
  /** Who creates it: the `actor` of the role events. */
  readonly actor: IActor;
}
