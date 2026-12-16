/**
 * One service the final deletion of a tenant waits for.
 */
export interface DeletionConfirmation {
  /** Id of the confirmation. */
  readonly id: string;
  /** Slug of the service. */
  readonly service: string;
  /** When the service confirmed; null while the platform waits for it. */
  readonly confirmedAt: Date | null;
}
