import type { IRole } from "../../../interfaces/IRole.ts";

/**
 * The result of a role update.
 */
export interface IRoleUpdate {
  /** The role after the update. */
  readonly role: IRole;
  /** Whether anything changed, so relationships were queued. */
  readonly hasChanged: boolean;
}
