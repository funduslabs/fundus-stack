/**
 * How long a tenant stays marked for deletion before an operator may start
 * the final deletion (`Data lifecycle`): 30 days. Not configurable, so no
 * installation deletes earlier by accident.
 */
export const tenantDeletionPeriodMs = 30 * 24 * 60 * 60 * 1000;
