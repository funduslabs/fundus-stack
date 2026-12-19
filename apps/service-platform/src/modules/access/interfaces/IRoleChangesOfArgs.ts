import type { IRolesUpdateDocument } from "./IRolesUpdateDocument.ts";
import type { IRole } from "../../../interfaces/IRole.ts";
import type { ITransaction } from "../../../interfaces/ITransaction.ts";

/**
 * A role and the update document to compare it with.
 */
export interface IRoleChangesOfArgs extends ITransaction {
  /** The role as it is. */
  readonly role: IRole;
  /** The validated update document. */
  readonly document: IRolesUpdateDocument;
}
