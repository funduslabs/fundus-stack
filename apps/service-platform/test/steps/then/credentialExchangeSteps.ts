/**
 * @file `Then` steps for the gateway's credential exchange: what the stub
 * platform received, what the gateway caches in Valkey, and that no answer to
 * a client carries a JWT.
 */
import { ok, strictEqual } from "node:assert";
import { Then } from "@cucumber/cucumber";
import { requireLastExchange, type ISentRequest } from "@fundusstack/testing";
import { exchangeKeysOf, hashOfCredential, SESSION_COOKIE_NAMES } from "@fundusstack/server";
import { decodeJwt } from "jose";
import { Valkey } from "iovalkey";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import type { StubPlatform } from "../../stubs/interfaces/StubPlatform.ts";

/** A compact JWT anywhere in a text. */
const JWT = /eyJ[\w-]+\.[\w-]+\.[\w-]+/u;

/** The stub platform of the scenario. */
function stubOf(world: PlatformWorld): StubPlatform {
  if (world.stubPlatform === undefined) throw new Error("The scenario has no stub platform.");
  return world.stubPlatform;
}

/**
 * The requests the gateway forwarded to the stub platform; each carries the
 * client's address in `x-forwarded-for`. Others come from outside the scenario: a process on
 * the machine that probes every new loopback port (`GET /`) reaches the
 * stub's port too.
 */
function forwardedTo(world: PlatformWorld): readonly ISentRequest[] {
  return stubOf(world).requests.filter((request) => request.headers["x-forwarded-for"] !== undefined);
}

/** A header of the request the gateway forwarded to the stub platform last. */
function lastHeaderOf(world: PlatformWorld, name: string): string | undefined {
  const request = forwardedTo(world).at(-1);
  if (request === undefined) throw new Error("The stub platform received no request.");
  return request.headers[name];
}

Then(
  "the stub platform received the header {string} as {string}",
  function (this: PlatformWorld, name: string, value: string) {
    strictEqual(lastHeaderOf(this, name), value.replaceAll("{scenario}", this.scenarioId));
  },
);

Then("the stub platform received no header {string}", function (this: PlatformWorld, name: string) {
  strictEqual(lastHeaderOf(this, name), undefined);
});

Then(
  "the stub platform received the header {string} with the JWT it issued",
  function (this: PlatformWorld, name: string) {
    const token = stubOf(this).issued.at(-1);
    ok(token !== undefined, "The stub platform issued no JWT.");
    strictEqual(lastHeaderOf(this, name), `Bearer ${token}`);
  },
);

Then("the stub platform was asked for {int} exchange(s)", function (this: PlatformWorld, count: number) {
  strictEqual(stubOf(this).exchanges.length, count);
});

Then("the stub platform received no request", function (this: PlatformWorld) {
  strictEqual(forwardedTo(this).length, 0);
});

Then("the answer contains no JWT", function (this: PlatformWorld) {
  const { response } = requireLastExchange(this);
  const answer = `${JSON.stringify(response.headers)}${response.text}`;
  ok(!JWT.test(answer), "The answer contains a JWT.");
  for (const token of this.stubPlatform?.issued ?? [])
    ok(!answer.includes(token), "The answer contains the JWT.");
});

Then(
  "the gateway caches a platform JWT of {string} for his session in {string}",
  async function (this: PlatformWorld, alias: string, tenant: string) {
    const { host } = requireTenant(this, tenant);
    const cookies = requirePrincipal(this, alias).client.cookies.get(host);
    const session = cookies?.get(SESSION_COOKIE_NAMES.user);
    ok(session !== undefined, `"${alias}" has no session in "${tenant}".`);
    const keys = exchangeKeysOf(hashOfCredential(session));
    const valkey = new Valkey(this.environment.valkey.url);
    try {
      const entry = await valkey.hget(keys.cache, `session ${host.toLowerCase()} platform`);
      ok(entry !== null, "Nothing is cached for the session.");
      const [endsAt, token] = entry.split(" ");
      const claims = decodeJwt(token ?? "");
      strictEqual(claims.aud, "platform");
      strictEqual(claims.sub, this.values.get(`${alias}.id`));
      strictEqual(claims["act"], undefined);
      ok(Number(endsAt) < (claims.exp ?? 0) * 1000, "The entry outlives the JWT.");
      const lifetime = await valkey.pttl(keys.cache);
      ok(lifetime > 0 && lifetime <= 55_000, `The entry lives ${lifetime} ms.`);
    } finally {
      valkey.disconnect();
    }
  },
);
