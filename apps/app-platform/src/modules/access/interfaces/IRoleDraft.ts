/** The name and description of a role as the dialog edits them (`useRoleDraft`). */
export interface IRoleDraft {
  /** The name as typed. */
  readonly name: string;
  /** The description as typed. */
  readonly description: string;
  /** Whether another role has the name already. */
  readonly isNameTaken: boolean;
  /** Changes the name. */
  readonly onNameChange: (name: string) => void;
  /** Changes the description. */
  readonly onDescriptionChange: (description: string) => void;
}
