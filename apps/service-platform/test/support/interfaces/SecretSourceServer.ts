import type { StartedTestContainer } from "testcontainers";

/** Where a secret of the source is. */
export interface SourceSecretPlace {
  /** The tenant it belongs to. */
  readonly tenantId: string;
  /** The path in the source. */
  readonly path: string;
  /** Its name. */
  readonly name: string;
}

/** The secret source of a scenario (`test/containers/secretSource/server.ts`). */
export interface SecretSourceServer {
  /** The URL it is registered with, on the run's network. */
  readonly url: string;
  /** Stores a secret in the source, or replaces its value. */
  readonly setSecret: (secret: SourceSecretPlace & { readonly value: string }) => Promise<void>;
  /** Removes a secret from the source. */
  readonly removeSecret: (secret: SourceSecretPlace) => Promise<void>;
  /** Whether the source answers, or is unavailable. */
  readonly setAvailable: (isAvailable: boolean) => Promise<void>;
  /** The secrets it resolved, oldest first. */
  readonly resolutions: () => Promise<readonly SourceSecretPlace[]>;
  /** How many requests reached it, whatever they asked for. */
  readonly requestCount: () => Promise<number>;
  /** The container, stopped after the scenario. */
  readonly container: StartedTestContainer;
}
