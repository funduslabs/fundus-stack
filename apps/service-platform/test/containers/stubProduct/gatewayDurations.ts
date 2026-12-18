/**
 * The gateway's durations in the tests that the stub product's answers are
 * timed against, handed in by the test (`FORWARD_TIMEOUT_MS`,
 * `EVENT_STREAM_IDLE_TIMEOUT_MS`; `test/support/service/startGateway.ts`).
 */
export const FORWARD_TIMEOUT_MS = Number(process.env.FORWARD_TIMEOUT_MS);

/** See `FORWARD_TIMEOUT_MS`. */
export const EVENT_STREAM_IDLE_TIMEOUT_MS = Number(process.env.EVENT_STREAM_IDLE_TIMEOUT_MS);
