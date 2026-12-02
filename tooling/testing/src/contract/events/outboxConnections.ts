import type { Sql } from "postgres";

/**
 * One open connection per outbox database URL, shared by the step hooks
 * of a Cucumber process and closed after the run.
 */
export const outboxConnections = new Map<string, Sql>();
