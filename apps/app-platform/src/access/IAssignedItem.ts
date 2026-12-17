/** A role or permission a principal holds directly, as the editor lists it. */
export interface IAssignedItem {
  /** The id of the role or permission. */
  readonly id: string;
  /** Its name, or its id while it is unknown. */
  readonly label: string;
  /** Its description, if it has one. */
  readonly description?: string;
}
