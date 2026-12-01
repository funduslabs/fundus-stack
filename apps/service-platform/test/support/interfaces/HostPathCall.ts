import type { TestClient } from "./TestClient.ts";
import type { TestEnvironment } from "./TestEnvironment.ts";

/**
 * Where a harness request goes and who sends it.
 */
export interface HostPathCall {
  /** The environment of the run. */
  readonly environment: TestEnvironment;
  /** The sending client. */
  readonly client: TestClient;
  /** Target host. */
  readonly host: string;
  /** Path. */
  readonly path: string;
}
