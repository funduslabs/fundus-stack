import type { TenantFixture } from "./TenantFixture.ts";
import type { TestClient } from "./TestClient.ts";
import type { TestEnvironment } from "./TestEnvironment.ts";

/**
 * A signed-in user whose id the harness reads.
 */
export interface UserIdLookup {
  /** The environment of the run. */
  readonly environment: TestEnvironment;
  /** The user's browser, with its session cookie. */
  readonly client: TestClient;
  /** The user's tenant. */
  readonly tenant: TenantFixture;
}
