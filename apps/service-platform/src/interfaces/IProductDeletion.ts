/**
 * A disabled product of a tenant whose data waits to be deleted.
 */
export interface IProductDeletion {
  /** Slug of the product. */
  readonly product: string;
  /** Id of the confirmation the product gives. */
  readonly id: string;
  /** When the product was disabled; the 30 days start here. */
  readonly disabledAt: Date;
  /** When `platform.product.purge_due` was last emitted; null until the final deletion starts. */
  readonly purgeDueAt: Date | null;
  /** When the product confirmed; null while the platform waits for it. */
  readonly confirmedAt: Date | null;
  /** When operators were last reminded of it; null before the first reminder. */
  readonly remindedAt: Date | null;
}
