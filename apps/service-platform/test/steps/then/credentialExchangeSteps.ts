/**
 * @file `Then` steps for the gateway's credential exchange: what the gateway
 * caches in Valkey, and that no answer to a client carries a JWT.
 */
import { ok, strictEqual } from "node:assert";
import { Then } from "@cucumber/cucumber";
import { requireLastExchange } from "@fundusstack/testing";
import { exchangeKeysOf, hashOfCredential, SESSION_COOKIE_NAMES } from "@fundusstack/server";
import { decodeJwt } from "jose";
import { Valkey } from "iovalkey";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** A compact JWT anywhere in a text. */
const JWT = /eyJ[\w-]+\.[\w-]+\.[\w-]+/u;

Then("the answer contains no JWT", function (this: PlatformWorld) {
  const { response } = requireLastExchange(this);
  ok(!JWT.test(`${JSON.stringify(response.headers)}${response.text}`), "The answer contains a JWT.");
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
