/**
 * @file `When` steps that send a request to the service: anonymously or as
 * a principal, to the operator address or a tenant host. Paths are full paths
 * (`/api/platform/v1/...`, `/.well-known/...`); `{name}` is replaced by a
 * remembered value. Also: requests started without waiting for the answer,
 * a GET repeated until a value is reached, and waiting for time-based
 * behaviour (durations are short in tests).
 */
import { interpolate, readJsonPointer, waitUntil } from "@fundusstack/testing-sdk/steps";
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { When } from "@cucumber/cucumber";
import { createTestClient } from "../../support/createTestClient.ts";
import { postStreamedBody } from "../../support/http/postStreamedBody.ts";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** How long a GET is repeated until its value is reached. */
const POLL_TIMEOUT_MS = 20_000;

/**
 * Pause between two polls: at most 20 polls in `POLL_TIMEOUT_MS`, the limit
 * of one client address per window at the gateway (`TEST_RATE_LIMITS.perClient`).
 */
const POLL_INTERVAL_MS = 1_000;

When("I send {word} {string}", async function (this: PlatformWorld, method: string, path: string) {
  await sendScenarioRequest(this, { method, path });
});

When(
  "I send {word} {string} to tenant {string}",
  async function (this: PlatformWorld, method: string, path: string, tenant: string) {
    await sendScenarioRequest(this, { method, path, tenant });
  },
);

When(
  "{string} sends {word} {string}",
  async function (this: PlatformWorld, principal: string, method: string, path: string) {
    await sendScenarioRequest(this, { method, path, principal });
  },
);

When(
  "{string} sends {word} {string} to tenant {string}",
  async function (this: PlatformWorld, principal: string, method: string, path: string, tenant: string) {
    await sendScenarioRequest(this, { method, path, tenant, principal });
  },
);

When("I start sending {word} {string}", function (this: PlatformWorld, method: string, path: string) {
  this.backgroundRequests.push(sendScenarioRequest(this, { method, path }));
});

When("{int} second(s) pass(es)", { timeout: 60_000 }, async function (this: PlatformWorld, seconds: number) {
  await sleep(seconds * 1000);
});

When("{int} milliseconds pass", async function (this: PlatformWorld, milliseconds: number) {
  await sleep(milliseconds);
});

When(
  "{string} starts sending {word} {string} to tenant {string}",
  function (this: PlatformWorld, principal: string, method: string, path: string, tenant: string) {
    this.backgroundRequests.push(sendScenarioRequest(this, { method, path, tenant, principal }));
  },
);

When(
  "{string} sends GET {string} to tenant {string} until the response value {string} is {string}",
  { timeout: 30_000 },
  async function (
    this: PlatformWorld,
    principal: string,
    path: string,
    tenant: string,
    pointer: string,
    expected: string,
  ) {
    const wanted = interpolate(expected, this.values);
    // Polls from an address of its own, so they do not use up the principal's rate limit.
    const { clientAddress } = createTestClient();
    // What the last poll saw, so a timeout tells a missing value from a wrong one.
    let last = "no answer";
    const deadline = Date.now() + POLL_TIMEOUT_MS;
    try {
      await waitUntil(
        async () => {
          const exchange = await sendScenarioRequest(this, {
            method: "GET",
            path,
            tenant,
            principal,
            clientAddress,
          });
          if (exchange.response.status === 429) {
            // The address's limit is used up anyway: wait as told, but not past the deadline.
            const retryAfterMs = Number(exchange.response.headers["retry-after"] ?? "1") * 1000;
            last = `429 rate_limited, Retry-After ${retryAfterMs / 1000} s`;
            await sleep(Math.max(0, Math.min(retryAfterMs, deadline - Date.now())));
            return undefined;
          }
          const value = readJsonPointer(exchange.response.json, pointer);
          const text = typeof value === "string" ? value : JSON.stringify(value);
          last = `${exchange.response.status} ${text ?? "(none)"}: ${exchange.response.text.slice(0, 600)}`;
          return text === wanted ? exchange : undefined;
        },
        {
          timeoutMs: POLL_TIMEOUT_MS,
          intervalMs: POLL_INTERVAL_MS,
          description: `${pointer} of GET ${path} to be ${wanted}`,
        },
      );
    } catch (error) {
      throw new Error(`${error instanceof Error ? error.message : String(error)} Last answer: ${last}`, {
        cause: error,
      });
    }
  },
);

When(
  /^a body of (\d+) bytes without a length is posted (with|without) an Idempotency-Key to "([^"]+)" of tenant "([^"]+)"$/u,
  async function (this: PlatformWorld, bytes: string, key: string, path: string, tenant: string) {
    const headers = key === "with" ? { "idempotency-key": randomUUID() } : {};
    await postStreamedBody(this, { tenant, path, bytes: Number(bytes), headers });
  },
);
