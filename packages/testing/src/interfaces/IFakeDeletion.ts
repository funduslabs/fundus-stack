/** A running deletion the platform waits for the product's confirmation of. */
export interface IFakeDeletion {
  /** Id of the `deletion-confirmations` resource. */
  readonly id: string;
  /** When the product confirmed; `null` while the platform waits. */
  readonly confirmedAt: string | null;
}
