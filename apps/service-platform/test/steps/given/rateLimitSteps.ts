/**
 * @file `Given` step that uses up the limit of `service-gateway` per client
 * address (`TEST_RATE_LIMITS.perClient`), so that the principal's next
 * request that the gateway counts by its address is `429`. The limit applies
 * in a window of `TEST_RATE_LIMIT_WINDOW` from its first request. It is used
 * up in bursts sized by the requests the gateway says are left (`RateLimit`
 * `r`), so that a window that ends while the step runs, as it can under the
 * load of a full run, is used up again from its start. The time left is
 * measured when the limit is used up, not when the gateway counted, which
 * under load can be seconds earlier. The limits themselves are tested by
 * `features/flows/gatewayRateLimits.feature`.
 */
import { setTimeout as sleep } from "node:timers/promises";
import { Given } from "@cucumber/cucumber";
import type { ISentRequest } from "@fundusstack/testing-sdk/steps";
import { sendClientRequest } from "../../support/http/sendClientRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { TestClient } from "../../support/interfaces/TestClient.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { TEST_RATE_LIMITS, TEST_RATE_LIMIT_WINDOW } from "../../support/service/startGateway.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

/** Bursts of requests before the step gives up on a limit. */
const MAX_BURSTS = 6;

/**
 * Time limit of the step: enough to use the limit up, wait for a window to
 * end and use it up again under load, which the default of one window is
 * not.
 */
const STEP_TIMEOUT_MS = 3 * Number.parseInt(TEST_RATE_LIMIT_WINDOW, 10) * 1000;

/**
 * Seconds the used-up window must still last, so that the scenario's next
 * request falls into it; with less, the step waits for the window to end and
 * uses the limit up again.
 */
const MIN_REMAINING_SECONDS = 4;

/** Rounds of using up before the step gives up. */
const MAX_ROUNDS = 4;

/** The used-up window of the limit, in milliseconds since the epoch. */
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
 * Sends `ANONYMOUS_REQUEST` until the gateway answers `429`: once, then in bursts of
 * one more request than the fewest the gateway said were left.
 *
 * @returns When the used-up window ends, by the clock of the step.
 */
async function exhaust(world: PlatformWorld, client: TestClient): Promise<UsedUpWindow> {
  const port = world.environment.service.port;
  const leftAfterBursts: number[] = [];
  let size = 1;
  for (let burst = 0; burst < MAX_BURSTS; burst += 1) {
    const sentAt = Date.now();
    const exchanges = await Promise.all(
      Array.from({ length: size }, () => sendClientRequest({ port, client, request: ANONYMOUS_REQUEST })),
    );
    const limited = exchanges.find((exchange) => exchange.response.status === 429);
    if (limited !== undefined) {
      // The gateway rounds the seconds up when it counts, some time between sending and receiving.
      const retryAfterMs = Number(limited.response.headers["retry-after"] ?? "0") * 1000;
      return { endsAfter: sentAt + retryAfterMs - 1000, endsBy: Date.now() + retryAfterMs };
    }
    const left = Math.min(...exchanges.map((exchange) => requestsLeftOf(exchange.response.headers)));
    leftAfterBursts.push(left);
    size = Number.isFinite(left) ? left + 1 : TEST_RATE_LIMITS.perClient + 1;
  }
  throw new Error(
    `The rate limit of ${client.clientAddress} did not apply within ${MAX_BURSTS} bursts; ` +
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

Given(
  "{string} has used up the rate limit of its client address",
  { timeout: STEP_TIMEOUT_MS },
  async function (this: PlatformWorld, alias: string) {
    const { client } = requirePrincipal(this, alias);
    for (let round = 0; round < MAX_ROUNDS; round += 1) {
      const window = await exhaust(this, client);
      if (window.endsAfter - Date.now() >= MIN_REMAINING_SECONDS * 1000) return;
      await sleep(Math.max(0, window.endsBy - Date.now()));
    }
    throw new Error(`The rate limit was not used up with enough time left within ${MAX_ROUNDS} windows.`);
  },
);
