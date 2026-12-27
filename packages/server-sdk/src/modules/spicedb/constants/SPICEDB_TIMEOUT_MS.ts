/**
 * How long SpiceDB has to answer a call, body included. A SpiceDB that takes
 * the connection and hangs would otherwise hold up the caller for good, with
 * the row it locked. Checks take milliseconds.
 */
export const SPICEDB_TIMEOUT_MS = 5_000;
