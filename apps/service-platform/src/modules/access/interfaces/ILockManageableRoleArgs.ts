import type { IRoleId } from "./IRoleId.ts";
import type { ITransaction } from "../../../interfaces/ITransaction.ts";

/**
 * One role, inside the caller's tenant transaction.
 */
export interface ILockManageableRoleArgs extends IRoleId, ITransaction {}
