/**
 * @file The Valkey client of service-platform (`iovalkey`): connections
 * for realtime pub/sub and for the state replicas share (rate limits,
 * `Idempotency-Key` records).
 */
export { createValkeyConnection } from "./createValkeyConnection.ts";
