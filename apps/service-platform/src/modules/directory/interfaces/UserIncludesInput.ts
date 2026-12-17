import type { User } from "../../../interfaces/User.ts";

/**
 * Users whose related resources `include` asks for.
 */
export interface UserIncludesInput {
  /** The users of the document. */
  readonly users: readonly User[];
  /** Requested relationships: `teams`, `roles`, `permissions`, `effectivePermissions`. */
  readonly include: readonly string[];
}
