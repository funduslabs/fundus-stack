/** What a member of a team is called and whether they are synced. */
export interface ITeamMemberLabel {
  /** The name; the id while it is unknown. */
  readonly name: string;
  /** The email of a user whose name is not already the email. */
  readonly email?: string;
  /** Whether a directory maintains the user. */
  readonly isManaged: boolean;
}
