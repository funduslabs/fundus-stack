import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { FormerUserInput } from "./FormerUserInput.ts";

/**
 * Erases what another module knows about a user being deleted, inside the
 * deletion's transaction. That module depends on the directory, so the
 * route hands its function in.
 */
export type EraseUserData = (transaction: TenantTransaction, user: FormerUserInput) => Promise<void>;
