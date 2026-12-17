import type { IAccessRelationship } from "./IAccessRelationship.ts";

/** Roles or permissions given to, or taken from, a user, team or service account. */
export interface IAccessInput extends IAccessRelationship {
  /** The ids of the roles or permissions. */
  readonly ids: readonly string[];
  /** Teams only: the assignment also reaches the members of every subteam. */
  readonly isIncludingSubteams?: boolean;
}
