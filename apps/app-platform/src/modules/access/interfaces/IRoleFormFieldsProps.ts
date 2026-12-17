/** Props of `RoleFormFields`. */
export interface IRoleFormFieldsProps {
  /** The name as typed. */
  readonly name: string;
  /** The description as typed. */
  readonly description: string;
  /** Changes the name. */
  readonly onNameChange: (name: string) => void;
  /** Changes the description. */
  readonly onDescriptionChange: (description: string) => void;
}
