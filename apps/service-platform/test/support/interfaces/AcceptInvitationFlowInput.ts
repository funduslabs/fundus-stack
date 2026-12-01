import type { TenantFixture } from "./TenantFixture.ts";
import type { TestClient } from "./TestClient.ts";
import type { TestEnvironment } from "./TestEnvironment.ts";

/**
 * An invitation the harness accepts through the API.
 */
export interface AcceptInvitationFlowInput {
  /** The environment of the run. */
  readonly environment: TestEnvironment;
  /** The browser of the invited user; gets the session cookie. */
  readonly client: TestClient;
  /** The tenant that invited. */
  readonly tenant: TenantFixture;
  /** The invited address. */
  readonly email: string;
  /** Name the user chooses. */
  readonly displayName: string;
  /** The token of the invitation, when it is known; otherwise read from the invitation mail. */
  readonly token?: string;
}
