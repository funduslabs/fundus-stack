/** A tenant that waits to be deleted, as the reminder to the operators names it. */
export interface ITenantAwaitingDeletion {
  /** The tenant. */
  readonly id: string;
  /** Short name. */
  readonly slug: string;
  /** Display name. */
  readonly name: string;
  /** `deletion_due` or `being_deleted`. */
  readonly status: "deletion_due" | "being_deleted";
  /** When an operator marked it for deletion. */
  readonly markedForDeletionAt: Date | null;
  /** When operators were last reminded of it. */
  readonly deletionRemindedAt: Date | null;
}
