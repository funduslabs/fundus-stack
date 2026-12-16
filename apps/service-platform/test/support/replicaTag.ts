/**
 * Tag of the scenarios that start service processes of their own
 * (replicas). Each one holds about 250 MB, so at most one such scenario runs
 * at a time (see `hooks.ts`), and `startReplica` refuses to start one for a
 * scenario without the tag.
 */
export const REPLICA_TAG = "@replica";
