import type { IPolicyMode } from "./IPolicyMode.ts";

/** A policy of the example console that decides which agent may call which tool. */
export interface IPolicy {
  /** ID of the policy. */
  readonly id: string;
  /** Name of the policy. */
  readonly name: string;
  /** What the policy does. */
  readonly description: string;
  /** How the gateway applies the policy. */
  readonly mode: IPolicyMode;
  /** The servers the policy applies to. */
  readonly scope: string;
  /** Number of decisions in the last 24 hours. */
  readonly decisions24h: number;
  /** Number of blocked calls in the last 24 hours. */
  readonly blocked24h: number;
  /** Name of the member who last edited the policy. */
  readonly editedBy: string;
  /** When the policy was last edited. */
  readonly editedAt: string;
}
