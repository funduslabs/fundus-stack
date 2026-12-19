/**
 * How long a tenant stays marked for deletion, and the data of a disabled
 * product is kept, before an operator may start the final deletion
 * (`Data lifecycle`): 30 days. Not configurable, so no installation deletes
 * earlier by accident.
 */
export const DELETION_PERIOD_MS = 2_592_000_000;
