/**
 * What changes about a product deletion: the start of the final deletion and
 * its repetitions, the product's confirmation and a reminder.
 */
export interface IProductDeletionChanges {
  /** When `platform.product.purge_due` was emitted. */
  readonly purgeDueAt?: Date;
  /** When the product confirmed. */
  readonly confirmedAt?: Date;
  /** When operators were reminded. */
  readonly remindedAt?: Date;
}
