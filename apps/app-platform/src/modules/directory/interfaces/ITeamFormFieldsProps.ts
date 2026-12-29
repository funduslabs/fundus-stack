import type { ChangeEvent, ReactNode } from "react";

/** Props of `TeamFormFields`. */
export interface ITeamFormFieldsProps {
  /** The name as typed. */
  readonly name: string;
  /** The description as typed. */
  readonly description: string;
  /** Whether a directory maintains the name and description, so that they only show. */
  readonly isManaged: boolean;
  /** The platform's refusal, or `null`. */
  readonly error: Error | null;
  /** Takes the name from its field. */
  readonly onNameChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Takes the description from its field. */
  readonly onDescriptionChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** The field of the parent team, above the name. */
  readonly parentField: ReactNode;
  /** Further fields below the description. */
  readonly children?: ReactNode;
}
