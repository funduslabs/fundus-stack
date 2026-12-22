/** The texts of an `AssignmentEditor` of roles or of permissions, in the page's language. */
export interface IAssignmentEditorTexts {
  /** The heading and the caption of the table: `Roles`. */
  readonly title: string;
  /** Shown when nothing is given directly. */
  readonly empty: string;
  /** Accessible name of the picker: `Role to add`. */
  readonly pickerLabel: string;
  /** The picker's placeholder. */
  readonly pickerPlaceholder: string;
}
