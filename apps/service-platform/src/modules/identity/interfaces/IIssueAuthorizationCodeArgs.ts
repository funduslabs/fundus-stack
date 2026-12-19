import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IGrantDraft } from "./IGrantDraft.ts";

/**
 * A grant and its authorization code to create.
 */
export interface IIssueAuthorizationCodeArgs {
  /** The open transaction. */
  readonly transaction: ITenantTransaction;
  /** What the grant is bound to. */
  readonly draft: IGrantDraft;
}
