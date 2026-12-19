import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * Users whose related resources `include` asks for.
 */
export interface IUserIncludesOfArgs {
  /** The users of the document. */
  readonly users: readonly IUser[];
  /** Requested relationships: `teams`, `roles`, `permissions`, `effectivePermissions`. */
  readonly include: readonly string[];
}
