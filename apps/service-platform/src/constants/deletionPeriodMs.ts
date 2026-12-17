/**
 * How long a tenant stays marked for deletion, and the data of a disabled
 * product is kept, before an operator may start the final deletion
 * (`Data lifecycle`): 30 days. Not configurable, so no installation deletes
 * earlier by accident.
 */
export const deletionPeriodMs = 30 * 24 * 60 * 60 * 1000;
