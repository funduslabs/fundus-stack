/** A role or permission a subject holds directly, as a row. */
export interface IAccessRow {
  /** The id of the role or permission. */
  readonly id: string;
  /** Its name, or its id while it is unknown. */
  readonly name: string;
  /** The second line: the role's description or the permission's namespace. */
  readonly detail: string;
  /** Whether a team's assignment also reaches the members of every subteam. */
  readonly isIncludingSubteams: boolean;
}
