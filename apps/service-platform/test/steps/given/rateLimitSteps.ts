/**
 * @file `Given` steps that use up the per-client rate limit, so that the
 * next request of the client is `429`. The limit is small in the test
 * configuration; the requests go to a public operation on the operator address.
 */
import { Given } from "@cucumber/cucumber";
import { sendClientRequest } from "../../support/http/sendClientRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { TestClient } from "../../support/interfaces/TestClient.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

/** More requests than the test configuration allows per client and window. */
const MAX_REQUESTS = 50;

/** Sends requests from the client until the service answers `429`. */
async function useUpRateLimit(world: PlatformWorld, client: TestClient): Promise<void> {
  for (let sent = 0; sent < MAX_REQUESTS; sent += 1) {
    const exchange = await sendClientRequest({
      port: world.environment.service.port,
      client,
      request: {
        method: "GET",
        host: testBaseHost,
        path: "/api/platform/v1/auth/sign-ins/01900000-0006-7300-8000-000000000000",
        headers: {},
      },
    });
    if (exchange.response.status === 429) return;
  }
  throw new Error(`The rate limit did not apply within ${MAX_REQUESTS} requests.`);
}

Given("I have used up my rate limit", async function (this: PlatformWorld) {
  await useUpRateLimit(this, this.client);
});

Given("{string} has used up the rate limit", async function (this: PlatformWorld, alias: string) {
  await useUpRateLimit(this, requirePrincipal(this, alias).client);
});
