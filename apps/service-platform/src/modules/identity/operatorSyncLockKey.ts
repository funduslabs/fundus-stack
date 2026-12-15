/**
 * Key of the PostgreSQL advisory lock a replica holds while it brings the
 * operators of SpiceDB and the identity data in line with the configuration,
 * so one replica does it at a time.
 */
export const operatorSyncLockKey = 7_316_142_906;
