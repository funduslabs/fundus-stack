/** The texts of an `AssignmentEditor`, in the page's language. */
export interface IAssignmentEditorLabels {
  /** The table's caption and the heading above it: `Roles`. */
  readonly title: string;
  /** The header of the name column. */
  readonly name: string;
  /** Shown when nothing is given directly. */
  readonly empty: string;
  /** The label of the add button. */
  readonly add: string;
  /** Accessible name of the picker: `Role to add`. */
  readonly select: string;
  /** The picker's placeholder. */
  readonly placeholder: string;
  /** The placeholder of the picker's search. */
  readonly search: string;
  /** Shown when the search finds nothing. */
  readonly noResults: string;
  /** The label of the remove button of an item, by its name. */
  readonly getRemoveLabel: (name: string) => string;
}
