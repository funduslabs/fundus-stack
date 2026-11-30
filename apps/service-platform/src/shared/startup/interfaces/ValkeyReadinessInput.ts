import type { RealtimeHub } from "../../realtime/index.ts";

/**
 * What the Valkey readiness check needs.
 */
export interface ValkeyReadinessInput {
  /** The realtime hub, whose publisher connection is pinged. */
  readonly realtime: RealtimeHub;
  /** `durations.readinessTimeout`. */
  readonly timeoutMs: number;
}
