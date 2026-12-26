/**
 * @file `Then` steps on what the stub platform received from the gateway,
 * and that no answer to a client carries a JWT.
 */
import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { interpolate, requireLastExchange, type ISentRequest } from "@fundusstack/testing-sdk/steps";
import type { GatewayWorld } from "../support/interfaces/GatewayWorld.ts";

/** A compact JWT anywhere in a text. */
const JWT = /eyJ[\w-]+\.[\w-]+\.[\w-]+/u;

/** The requests the gateway forwarded to the stub platform in the scenario; each carries the client's address. */
async function forwardedTo(world: GatewayWorld): Promise<readonly ISentRequest[]> {
  const { stubPlatform } = world.environment;
  await stubPlatform.settle();
  return stubPlatform.requests().filter((request) => request.headers["x-forwarded-for"] !== undefined);
}

/** A header of the request the gateway forwarded to the stub platform last. */
async function lastHeaderOf(world: GatewayWorld, name: string): Promise<string | undefined> {
  const request = (await forwardedTo(world)).at(-1);
  if (request === undefined) throw new Error("The stub platform received no request.");
  return request.headers[name];
}

Then(
  "the stub platform received the header {string} as {string}",
  async function (this: GatewayWorld, name: string, value: string) {
    strictEqual(await lastHeaderOf(this, name), interpolate(value, this.values));
  },
);

Then("the stub platform received no header {string}", async function (this: GatewayWorld, name: string) {
  strictEqual(await lastHeaderOf(this, name), undefined);
});

Then(
  "the stub platform received the header {string} with the JWT it issued",
  async function (this: GatewayWorld, name: string) {
    const header = await lastHeaderOf(this, name);
    const token = this.environment.stubPlatform.issued().at(-1);
    ok(token !== undefined, "The stub platform issued no JWT.");
    strictEqual(header, `Bearer ${token}`);
  },
);

Then("the stub platform was asked for {int} exchange(s)", async function (this: GatewayWorld, count: number) {
  const { stubPlatform } = this.environment;
  await stubPlatform.settle();
  strictEqual(stubPlatform.exchanges().length, count);
});

Then("the stub platform received no request", async function (this: GatewayWorld) {
  strictEqual((await forwardedTo(this)).length, 0);
});

Then("the answer contains no JWT", async function (this: GatewayWorld) {
  const { response } = requireLastExchange(this);
  const answer = `${JSON.stringify(response.headers)}${response.text}`;
  ok(!JWT.test(answer), "The answer contains a JWT.");
  const { stubPlatform } = this.environment;
  await stubPlatform.settle();
  for (const token of stubPlatform.issued()) ok(!answer.includes(token), "The answer contains the JWT.");
});
