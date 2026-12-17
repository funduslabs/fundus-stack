import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { GrantDraft } from "./GrantDraft.ts";

/**
 * A grant and its authorization code to create.
 */
export interface IssueCodeInput {
  /** The open transaction. */
  readonly transaction: TenantTransaction;
  /** What the grant is bound to. */
  readonly draft: GrantDraft;
}
