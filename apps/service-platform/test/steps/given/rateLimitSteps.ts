/**
 * @file `Given` steps that use up the rate limits of `service-gateway`, so
 * that the next request of the client, or of the principal, is `429`. The
 * gateway counts a request without a credential per client address and a
 * request whose credential it exchanged per credential and tenant
 * (`TEST_RATE_LIMITS`), each in a window of `TEST_RATE_LIMIT_WINDOW` from its
 * first request; a principal's limit is used up when both of its limits are.
 * Each limit is used up in bursts sized by the requests the gateway says are
 * left (`RateLimit` `r`), so that a window that ends while the step runs, as
 * it can under the load of a full run, is used up again from its start.
 */
import { setTimeout as sleep } from "node:timers/promises";
import { Given } from "@cucumber/cucumber";
import type { ISentRequest } from "@fundusstack/testing-sdk/steps";
import { sendClientRequest } from "../../support/http/sendClientRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { Principal } from "../../support/interfaces/Principal.ts";
import type { TestClient } from "../../support/interfaces/TestClient.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { TEST_RATE_LIMITS, TEST_RATE_LIMIT_WINDOW } from "../../support/service/startGateway.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

/** Bursts of requests before the step gives up on a limit. */
const MAX_BURSTS = 6;

/**
 * Time limit of the steps: enough to use the limits up, wait for a window to
 * end and use them up again under load, which the default of one window is
 * not.
 */
const STEP_TIMEOUT_MS = 3 * Number.parseInt(TEST_RATE_LIMIT_WINDOW, 10) * 1000;

/**
 * Seconds every used-up window must still last, so that the scenario's next
 * requests fall into it; with less, the step waits for the window to end and
 * uses the limits up again.
 */
const MIN_REMAINING_SECONDS = 4;

/** Rounds of using up before the step gives up. */
const MAX_ROUNDS = 4;

/** A used-up window of a limit, in milliseconds since the epoch. */
interface UsedUpWindow {
  /** The window ends after this. */
  readonly endsAfter: number;
  /** The window has ended by this. */
  readonly endsBy: number;
}

/** A public operation, which the gateway counts per client address. */
const ANONYMOUS_REQUEST: ISentRequest = {
  method: "GET",
  host: testBaseHost,
  path: "/api/platform/v1/auth/sign-ins/01900000-0006-7300-8000-000000000000",
  headers: {},
};

/**
 * Sends the request until the gateway answers `429`: once, then in bursts of
 * one more request than the fewest the gateway said were left.
 *
 * @returns When the used-up window ends, by the clock of the step.
 */
async function exhaust(
  world: PlatformWorld,
  client: TestClient,
  request: ISentRequest,
): Promise<UsedUpWindow> {
  const port = world.environment.service.port;
  const leftAfterBursts: number[] = [];
  let size = 1;
  for (let burst = 0; burst < MAX_BURSTS; burst += 1) {
    const sentAt = Date.now();
    const exchanges = await Promise.all(
      Array.from({ length: size }, () => sendClientRequest({ port, client, request })),
    );
    const limited = exchanges.find((exchange) => exchange.response.status === 429);
    if (limited !== undefined) {
      // The gateway rounds the seconds up when it counts, some time between sending and receiving.
      const retryAfterMs = Number(limited.response.headers["retry-after"] ?? "0") * 1000;
      return { endsAfter: sentAt + retryAfterMs - 1000, endsBy: Date.now() + retryAfterMs };
    }
    const left = Math.min(...exchanges.map((exchange) => requestsLeftOf(exchange.response.headers)));
    leftAfterBursts.push(left);
    size = Number.isFinite(left) ? left + 1 : TEST_RATE_LIMITS.perCredential + 1;
  }
  throw new Error(
    `The rate limit of ${request.host}${request.path} did not apply within ${MAX_BURSTS} bursts; ` +
      `requests left after each: ${leftAfterBursts.join(", ")}.`,
  );
}

/**
 * The fewest requests any limit of the answer leaves (`r` of `RateLimit`);
 * `Infinity` when the gateway counted none, as when Valkey did not answer.
 */
function requestsLeftOf(headers: Readonly<Record<string, string>>): number {
  const left = [...(headers["ratelimit"] ?? "").matchAll(/;r=(\d+)/g)].map((match) => Number(match[1]));
  return Math.min(...left);
}

/**
 * Uses up every limit of the requests at once: again after the shortest
 * window ended, until each has at least `MIN_REMAINING_SECONDS` left. The
 * time left is measured when the limits are used up, not when the gateway
 * counted, which under load can be seconds earlier.
 */
async function exhaustTogether(
  world: PlatformWorld,
  client: TestClient,
  requests: readonly ISentRequest[],
): Promise<void> {
  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const windows = await Promise.all(requests.map((request) => exhaust(world, client, request)));
    const firstEnd = Math.min(...windows.map((window) => window.endsAfter));
    if (firstEnd - Date.now() >= MIN_REMAINING_SECONDS * 1000) return;
    const shortest = windows.find((window) => window.endsAfter === firstEnd);
    await sleep(Math.max(0, (shortest?.endsBy ?? firstEnd) - Date.now()));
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

Given("I have used up my rate limit", { timeout: STEP_TIMEOUT_MS }, async function (this: PlatformWorld) {
  await exhaustTogether(this, this.client, [ANONYMOUS_REQUEST]);
});

Given(
  "{string} has used up the rate limit",
  { timeout: STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, alias: string) {
    const principal = requirePrincipal(this, alias);
    const credentialRequest = await credentialRequestOf(this, principal);
    await exhaustTogether(this, principal.client, [
      ...(credentialRequest === undefined ? [] : [credentialRequest]),
      ANONYMOUS_REQUEST,
    ]);
  },
);
