/** Roles or permissions to give to, or take from, a service account. */
export interface AssignmentChange {
  /** The service account. */
  readonly serviceAccountId: string;
  /** Role ids or permission ids (`<slug>.<name>`), at least one. */
  readonly ids: readonly string[];
}
