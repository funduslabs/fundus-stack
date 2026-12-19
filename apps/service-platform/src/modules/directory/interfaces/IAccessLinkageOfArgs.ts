import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * The direct roles and permissions and the effective permissions of one
 * subject that `include` asks for.
 */
export interface IAccessLinkageOfArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The user or service account. */
  readonly subject: { readonly type: "user" | "service_account"; readonly id: string };
  /** Requested relationships. */
  readonly wanted: ReadonlySet<string>;
}
