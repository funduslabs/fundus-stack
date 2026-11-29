import type { TenantFixture } from "./TenantFixture.ts";
import type { TestClient } from "./TestClient.ts";
import type { TestEnvironment } from "./TestEnvironment.ts";

/**
 * A subscription of the scenario's URL at the webhook receiver that the
 * harness creates.
 */
export interface WebhookSubscriptionInput {
  /** The environment of the run. */
  readonly environment: TestEnvironment;
  /** The browser of an admin of the tenant. */
  readonly client: TestClient;
  /** The tenant. */
  readonly tenant: TenantFixture;
  /** The URL to deliver to. */
  readonly url: string;
  /** Event types and patterns. */
  readonly eventTypes: readonly string[];
}
