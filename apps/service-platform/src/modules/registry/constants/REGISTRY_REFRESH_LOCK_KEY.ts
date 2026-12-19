/**
 * Key of the PostgreSQL advisory lock a replica holds while it refreshes
 * the registry, so one replica refreshes at a time (ADR G-0016 §6.3.1)
 * and every replica reads what the last one stored.
 */
export const REGISTRY_REFRESH_LOCK_KEY = 7_316_142_905;
