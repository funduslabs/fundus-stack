import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";

/**
 * The direct roles and permissions and the effective permissions of one
 * subject that `include` asks for.
 */
export interface AccessLinkageInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** The user or service account. */
  readonly subject: { readonly type: "user" | "service_account"; readonly id: string };
  /** Requested relationships. */
  readonly wanted: ReadonlySet<string>;
}
