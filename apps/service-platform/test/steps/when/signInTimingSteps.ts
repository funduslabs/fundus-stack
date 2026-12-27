/**
 * @file Steps that compare how long the sign-ins of an address that can sign
 * in and of one that cannot take, so the answer does not tell which
 * addresses have an account.
 */
import { Then } from "@cucumber/cucumber";
import { fail, ok } from "node:assert/strict";
import { createTestClient } from "../../support/createTestClient.ts";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";

/** The sign-ins of each address in a batch: with the two that warm up, fewer than a client address may send. */
const BATCH = 8;

/** How many batches there are at most, before a difference counts as one. */
const MAX_BATCHES = 4;

/** Starts one sign-in of the address at the tenant and returns how long the answer took. */
async function timeSignIn(
  world: PlatformWorld,
  input: { readonly tenant: string; readonly email: string; readonly clientAddress: string },
): Promise<number> {
  const { tenant, email, clientAddress } = input;
  world.pendingRequest = {
    headers: {},
    body: JSON.stringify({ data: { type: "sign-ins", attributes: { email, principalType: "user" } } }),
  };
  const started = performance.now();
  const exchange = await sendScenarioRequest(world, {
    method: "POST",
    path: "/api/platform/v1/auth/sign-ins",
    tenant,
    clientAddress,
  });
  const took = performance.now() - started;
  ok(exchange.response.status === 201, `The sign-in answered ${exchange.response.status}.`);
  return took;
}

/**
 * The other scenarios on the machine only ever make an answer slower, so the
 * fastest answer shows the work of the platform best, the better the more
 * answers there are. A difference that comes from them goes away with more
 * batches; one that comes from the platform stays.
 */
Then(
  "a sign-in of {string} at tenant {string} takes as long as one of {string}, within {int} percent or {int} milliseconds",
  { timeout: 120_000 },
  async function (
    this: PlatformWorld,
    unknown: string,
    tenant: string,
    known: string,
    percent: number,
    milliseconds: number,
  ) {
    const [first = "", second = ""] = [known, unknown].map(
      (alias) => this.principals.get(alias)?.email ?? mailAddressOf(alias, this.scenarioId),
    );
    let fastest: readonly [number, number] = [Infinity, Infinity];
    for (let batch = 0; batch < MAX_BATCHES; batch += 1) {
      const { clientAddress } = createTestClient();
      // The first round warms up the replica and is not counted.
      for (let round = 0; round <= BATCH; round += 1) {
        const times = [
          await timeSignIn(this, { tenant, email: first, clientAddress }),
          await timeSignIn(this, { tenant, email: second, clientAddress }),
        ] as const;
        if (round > 0) fastest = [Math.min(fastest[0], times[0]), Math.min(fastest[1], times[1])];
      }
      const allowed = Math.max(milliseconds, (Math.max(...fastest) * percent) / 100);
      if (Math.abs(fastest[0] - fastest[1]) <= allowed) return;
    }
    fail(`The fastest answers took ${fastest[0]} ms for "${known}" and ${fastest[1]} ms for "${unknown}".`);
  },
);
