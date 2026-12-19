/**
 * @file `Given` steps that use up the rate limits of `service-gateway`, so
 * that the next request of the client, or of the principal, is `429`. The
 * gateway counts a request without a credential per client address and a
 * request whose credential it exchanged per credential and tenant
 * (`TEST_RATE_LIMITS`), each in a window of `TEST_RATE_LIMIT_WINDOW` from its
 * first request; a principal's limit is used up when both of its limits are.
 */
import { setTimeout as sleep } from "node:timers/promises";
import { Given } from "@cucumber/cucumber";
import type { ISentRequest } from "@fundusstack/testing";
import { sendClientRequest } from "../../support/http/sendClientRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { Principal } from "../../support/interfaces/Principal.ts";
import type { TestClient } from "../../support/interfaces/TestClient.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { TEST_RATE_LIMITS } from "../../support/service/startGateway.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

/** Requests sent at once while a limit is used up. */
const BATCH_SIZE = 20;

/** More requests than any limit of the test gateway allows in one window. */
const MAX_REQUESTS = TEST_RATE_LIMITS.perCredential + 2 * BATCH_SIZE;

/**
 * Seconds every used-up window must still last, so that the scenario's next
 * requests fall into it; with less, the step waits for the window to end and
 * uses the limits up again.
 */
const MIN_REMAINING_SECONDS = 4;

/** Rounds of using up before the step gives up. */
const MAX_ROUNDS = 4;

/** A public operation, which the gateway counts per client address. */
const ANONYMOUS_REQUEST: ISentRequest = {
  method: "GET",
  host: testBaseHost,
  path: "/api/platform/v1/auth/sign-ins/01900000-0006-7300-8000-000000000000",
  headers: {},
};

/**
 * Sends the request in batches until the gateway answers `429`.
 *
 * @returns The seconds left in the window (`Retry-After`).
 */
async function exhaust(world: PlatformWorld, client: TestClient, request: ISentRequest): Promise<number> {
  const port = world.environment.service.port;
  for (let sent = 0; sent < MAX_REQUESTS; sent += BATCH_SIZE) {
    const batch = await Promise.all(
      Array.from({ length: BATCH_SIZE }, () => sendClientRequest({ port, client, request })),
    );
    const limited = batch.find((exchange) => exchange.response.status === 429);
    if (limited !== undefined) return Number(limited.response.headers["retry-after"] ?? "0");
  }
  throw new Error(
    `The rate limit of ${request.host}${request.path} did not apply within ${MAX_REQUESTS} requests.`,
  );
}

/**
 * Uses up every limit of the requests together: again after the shortest
 * window ended, until each has at least `MIN_REMAINING_SECONDS` left.
 */
async function exhaustTogether(
  world: PlatformWorld,
  client: TestClient,
  requests: readonly ISentRequest[],
): Promise<void> {
  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const remaining: number[] = [];
    for (const request of requests) remaining.push(await exhaust(world, client, request));
    const shortest = Math.min(...remaining);
    if (shortest >= MIN_REMAINING_SECONDS) return;
    await sleep(shortest * 1000);
  }
  throw new Error(`The rate limits were not used up together within ${MAX_ROUNDS} windows.`);
}

/**
 * A request of the principal that the gateway counts per credential: at the
 * host of its session cookie, or for a bearer token at the operator address
 * or the host of a tenant of the scenario, each to an operation that takes
 * the platform JWT the gateway exchanges the credential for. `undefined`
 * when the gateway counts none of them so, as for a JWT it does not
 * exchange, which only the client address limits.
 */
async function credentialRequestOf(
  world: PlatformWorld,
  principal: Principal,
): Promise<ISentRequest | undefined> {
  const cookieHosts = [...principal.client.cookies.keys()];
  const hosts =
    cookieHosts.length > 0
      ? cookieHosts
      : [testBaseHost, ...[...world.tenants.values()].map(({ host }) => host)];
  for (const host of hosts) {
    const request: ISentRequest = {
      method: "GET",
      host,
      path: host === testBaseHost ? "/api/platform/v1/tenants" : "/api/platform/v1/organization",
      headers: principal.headers,
    };
    const probe = await sendClientRequest({
      port: world.environment.service.port,
      client: principal.client,
      request,
    });
    if (probe.response.headers["ratelimit-policy"]?.includes('"credential"') === true) return request;
  }
  return undefined;
}

Given("I have used up my rate limit", async function (this: PlatformWorld) {
  await exhaustTogether(this, this.client, [ANONYMOUS_REQUEST]);
});

Given("{string} has used up the rate limit", async function (this: PlatformWorld, alias: string) {
  const principal = requirePrincipal(this, alias);
  const credentialRequest = await credentialRequestOf(this, principal);
  await exhaustTogether(this, principal.client, [
    ...(credentialRequest === undefined ? [] : [credentialRequest]),
    ANONYMOUS_REQUEST,
  ]);
});
