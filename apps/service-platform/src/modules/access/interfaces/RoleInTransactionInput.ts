import type { RoleIdInput } from "./RoleIdInput.ts";
import type { TransactionInput } from "./TransactionInput.ts";

/**
 * One role, inside the caller's tenant transaction.
 */
export interface RoleInTransactionInput extends RoleIdInput, TransactionInput {}
