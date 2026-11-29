/**
 * One dependency `/health/ready` checks, such as the database.
 */
export interface ReadinessCheck {
  /** Name shown in the health document, e.g. `postgres:connection`. */
  readonly name: string;
  /** Resolves when the dependency is usable and rejects with the reason otherwise. */
  readonly check: () => Promise<void>;
}
