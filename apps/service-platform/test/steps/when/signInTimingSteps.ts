/**
 * @file Steps that compare how long the sign-ins of an address that can sign
 * in and of one that cannot take, so the answer does not tell which
 * addresses have an account.
 */
import { Then, When } from "@cucumber/cucumber";
import { ok } from "node:assert/strict";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";

/** The median of durations in milliseconds. */
function medianOf(durations: readonly number[]): number {
  const sorted = durations.toSorted((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
}

/** Starts one sign-in of the address at the tenant and returns how long the answer took. */
async function timeSignIn(world: PlatformWorld, tenant: string, email: string): Promise<number> {
  world.pendingRequest = {
    headers: {},
    body: JSON.stringify({ data: { type: "sign-ins", attributes: { email, principalType: "user" } } }),
  };
  const started = performance.now();
  const exchange = await sendScenarioRequest(world, {
    method: "POST",
    path: "/api/platform/v1/auth/sign-ins",
    tenant,
  });
  const took = performance.now() - started;
  ok(exchange.response.status === 201, `The sign-in answered ${exchange.response.status}.`);
  return took;
}

When(
  "I time {int} sign-ins each of {string} and of {string} at tenant {string}, taking turns",
  { timeout: 120_000 },
  async function (this: PlatformWorld, count: number, known: string, unknown: string, tenant: string) {
    const addresses = [known, unknown].map(
      (alias) => this.principals.get(alias)?.email ?? mailAddressOf(alias, this.scenarioId),
    );
    const durations: [number[], number[]] = [[], []];
    // The first round warms up the replica and is not counted.
    for (let round = 0; round <= count; round += 1) {
      for (const [index, email] of addresses.entries()) {
        const took = await timeSignIn(this, tenant, email ?? "");
        if (round > 0) durations[index]?.push(took);
      }
    }
    this.values.set("signInMedians", JSON.stringify(durations.map(medianOf)));
  },
);

Then(
  "both take as long, within {int} percent or {int} milliseconds",
  function (this: PlatformWorld, percent: number, milliseconds: number) {
    const [known = 0, unknown = 0] = JSON.parse(this.values.get("signInMedians") ?? "[]") as number[];
    const allowed = Math.max(milliseconds, (Math.max(known, unknown) * percent) / 100);
    ok(Math.abs(known - unknown) <= allowed, `The medians are ${known} ms and ${unknown} ms.`);
  },
);
