/** A team as its form edits it. */
export interface ITeamInput {
  /** The name, trimmed. */
  readonly name: string;
  /** The description, trimmed. */
  readonly description: string;
  /** The team it goes below; none for a top-level team. */
  readonly parentId?: string | undefined;
}
