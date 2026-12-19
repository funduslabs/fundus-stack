/**
 * Key of the PostgreSQL advisory lock that one replica holds while it
 * migrates, so replicas that start together apply each migration once.
 */
export const MIGRATION_LOCK_KEY = 7_316_142_903;
