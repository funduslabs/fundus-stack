/** A role or permission given to a principal directly (a linkage of `relationships/roles` or `/permissions`). */
export interface DirectAssignment {
  /** The id of the role (`rol_…`) or permission (`<namespace>.<name>`). */
  readonly id: string;
  /** When it was assigned, when the platform says. */
  readonly assignedAt?: string;
}
