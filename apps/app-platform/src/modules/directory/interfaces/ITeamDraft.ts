import type { ChangeEvent } from "react";

/** The name and description of a team as typed in its form. */
export interface ITeamDraft {
  /** The name as typed. */
  readonly name: string;
  /** The description as typed. */
  readonly description: string;
  /** Takes the name from its field. */
  readonly handleNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Takes the description from its field. */
  readonly handleDescriptionChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
}
