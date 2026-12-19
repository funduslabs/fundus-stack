/**
 * The confirmation a service gives, or the platform still waits for, that it
 * deleted data.
 */
export interface IDeletionConfirmation {
  /** Id of the confirmation. */
  readonly id: string;
  /** Slug of the service. */
  readonly service: string;
  /** When the service confirmed; null while the platform waits for it. */
  readonly confirmedAt: Date | null;
}
