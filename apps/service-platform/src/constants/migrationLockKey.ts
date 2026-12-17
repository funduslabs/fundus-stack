/**
 * Key of the PostgreSQL advisory lock that one replica holds while it
 * migrates, so replicas that start together apply each migration once.
 */
export const migrationLockKey = 7_316_142_903;
