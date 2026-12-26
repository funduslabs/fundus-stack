/**
 * What `handleDeletionEvent` did:
 *
 * - `confirmed`: deleted the data and confirmed it.
 * - `alreadyDone`: the platform waits for nothing any more. After
 *   `platform.tenant.purge_due` the data was deleted again, after
 *   `platform.product.purge_due` it was deleted by an earlier run.
 * - `notPending`: no deletion of this product's data runs for the tenant, so
 *   nothing was deleted: the event came late or twice.
 * - `ignored`: the event asks for no deletion of this service.
 */
export type IDeletionOutcome = "confirmed" | "alreadyDone" | "notPending" | "ignored";
