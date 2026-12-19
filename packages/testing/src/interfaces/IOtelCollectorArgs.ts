import type { ContainerImageInput } from "./ContainerImageInput.ts";

/**
 * Input of `startOtelCollector`.
 */
export interface IOtelCollectorArgs extends ContainerImageInput {
  /**
   * How many OTLP/HTTP receivers it has, one per worker of a run that shares
   * it: receiver `n` listens on port `4318 + n` and marks what it receives
   * with the resource attribute `fundus.test.receiver`; 1 when absent.
   */
  readonly receivers?: number;
}
