import type { IResult } from "@fundusstack/platform-sdk/core";

/**
 * One dependency `GET /api/<slug>/v<N>/health/ready` checks, such as the database.
 */
export interface IReadinessCheck {
  /** Name shown in the health document, e.g. `postgres:connection`. */
  readonly name: string;
  /**
   * Returns `ok` when the dependency is usable and `err` with the reason as
   * `detail` otherwise. A check that resolves without a result passes and one
   * that rejects fails, for checks that do not return results yet; its
   * error is logged, never shown (policy § 10.6 (3)). The `detail` is shown
   * to whoever asks, so it names no value of a dependency's error.
   */
  readonly check: () => Promise<IResult<void, { readonly detail: string }> | void>;
}
