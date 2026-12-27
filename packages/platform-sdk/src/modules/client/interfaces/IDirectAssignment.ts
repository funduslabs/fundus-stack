/** A role or permission given to a principal directly (a linkage of `relationships/roles` or `/permissions`). */
export interface IDirectAssignment {
  /** The id of the role or permission (`<slug>.<name>`). */
  readonly id: string;
  /** When it was assigned, when the platform says. */
  readonly assignedAt?: string;
}
