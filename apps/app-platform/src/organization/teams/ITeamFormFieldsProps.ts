import type { ChangeEvent } from "react";

/** Props of `TeamFormFields`. */
export interface ITeamFormFieldsProps {
  /** The name as typed. */
  readonly name: string;
  /** The description as typed. */
  readonly description: string;
  /** The platform's refusal, or `null`. */
  readonly error: Error | null;
  /** Takes the name from its field. */
  readonly onNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Takes the description from its field. */
  readonly onDescriptionChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
}
