import { createTestClient } from "../createTestClient.ts";
import type { TestClient } from "../interfaces/TestClient.ts";
import type { TestEnvironment } from "../interfaces/TestEnvironment.ts";
import { testBaseHost } from "../testBaseHost.ts";
import { harnessOperatorEmail } from "./harnessOperatorEmail.ts";
import { signInThroughApi } from "./signInThroughApi.ts";

/** Sign in again when the session ends within this many milliseconds. */
const RENEW_BEFORE_MS = 15_000;

/**
 * A client of the harness operator with a live operator session, signing
 * in first when needed (enrolling its authenticator app the first time).
 * Each call gets a fresh client address, so the harness never hits the
 * per-client rate limit; the cookies are shared.
 */
export async function harnessOperatorClient(environment: TestEnvironment): Promise<TestClient> {
  const operator = environment.identity.harnessOperator;
  if (operator.sessionExpiresAt - Date.now() < RENEW_BEFORE_MS) {
    const signInClient = { ...createTestClient(), cookies: operator.client.cookies };
    const authenticator = await signInThroughApi({
      environment,
      client: signInClient,
      host: testBaseHost,
      email: harnessOperatorEmail,
      principalType: "operator",
      ...(operator.authenticator ? { authenticator: operator.authenticator } : {}),
    });
    if (authenticator !== undefined) operator.authenticator = authenticator;
    // `durations.session` of the test configuration.
    operator.sessionExpiresAt = Date.now() + 60_000;
  }
  return { ...createTestClient(), cookies: operator.client.cookies };
}
