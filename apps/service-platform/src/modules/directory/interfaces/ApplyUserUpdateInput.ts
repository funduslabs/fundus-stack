import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { UpdateUserInput } from "./UpdateUserInput.ts";

/**
 * A user change and the open transaction of its tenant.
 */
export interface ApplyUserUpdateInput extends UpdateUserInput {
  /** The transaction. */
  readonly transaction: TenantTransaction;
}
