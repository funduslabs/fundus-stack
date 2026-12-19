/**
 * The PostgreSQL setting that marks a transaction of the workers that look
 * for disabled products whose data waits to be deleted, across tenants. Set
 * with `SET LOCAL` semantics by `withProductDeletionTransaction`.
 */
export const PRODUCT_DELETION_SETTING = "app.product_deletion";
