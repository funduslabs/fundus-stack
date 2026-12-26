/**
 * @file `Then` steps on the JWKS and the access token of the last response.
 */
import { interpolate, requireLastExchange } from "@fundusstack/testing-sdk/steps";
import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { decodeJwt, decodeProtectedHeader } from "jose";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The key ids of the JWKS in the last response. */
function keyIdsOf(world: PlatformWorld): string[] {
  const body = requireLastExchange(world).response.json as {
    readonly keys?: readonly { readonly kid?: string }[];
  };
  return (body.keys ?? []).map((key) => key.kid ?? "");
}

Then("the JWKS lists the key {string}", function (this: PlatformWorld, key: string) {
  const kid = interpolate(key, this.values);
  ok(keyIdsOf(this).includes(kid), `The JWKS does not list ${kid}.`);
});

Then("the JWKS lists {int} or more keys", function (this: PlatformWorld, count: number) {
  ok(keyIdsOf(this).length >= count, `The JWKS lists ${keyIdsOf(this).length} keys.`);
});

/** The `access_token` of the last response. */
function accessTokenOf(world: PlatformWorld): string {
  const body = requireLastExchange(world).response.json as { readonly access_token?: unknown };
  ok(typeof body.access_token === "string", "The response has no access_token.");
  return body.access_token;
}

Then(
  "the access token claim {string} is {string}",
  function (this: PlatformWorld, claim: string, expected: string) {
    const value = decodeJwt(accessTokenOf(this))[claim];
    strictEqual(
      typeof value === "string" ? value : JSON.stringify(value),
      interpolate(expected, this.values),
    );
  },
);

Then("the access token has no claim {string}", function (this: PlatformWorld, claim: string) {
  strictEqual(decodeJwt(accessTokenOf(this))[claim], undefined);
});

Then(
  "the access token header {string} is {string}",
  function (this: PlatformWorld, name: string, expected: string) {
    strictEqual(String(decodeProtectedHeader(accessTokenOf(this))[name]), expected);
  },
);
