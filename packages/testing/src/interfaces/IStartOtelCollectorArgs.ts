import type { IContainerImage } from "./IContainerImage.ts";

/**
 * Input of `startOtelCollector`.
 */
export interface IStartOtelCollectorArgs extends IContainerImage {
  /**
   * How many OTLP/HTTP receivers it has, one per worker of a run that shares
   * it: receiver `n` listens on port `4318 + n` and marks what it receives
   * with the resource attribute `fundus.test.receiver`; 1 when absent.
   */
  readonly receivers?: number;
  /**
   * Whether it keeps the spans and metric points it receives for `spans`
   * and `metricPoints`; true when absent. A run that shares it, whose
   * workers each follow their own receiver (`followOtelCollector`), passes
   * false: kept for the whole run, they fill the heap of its process.
   */
  readonly shouldKeepRecords?: boolean;
}
