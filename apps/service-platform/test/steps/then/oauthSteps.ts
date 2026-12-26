/**
 * @file `Then` steps on OAuth redirects, ID tokens and consents.
 */
import { interpolate, readJsonPointer, requireLastExchange, waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { createLocalJWKSet, decodeJwt, jwtVerify } from "jose";
import { readAsOwner } from "../../support/http/readAsOwner.ts";
import { sendClientRequest } from "../../support/http/sendClientRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** The `Location` of the last response, or `meta.redirectUri` of a decision. */
function redirectOf(world: PlatformWorld): URL {
  const { response } = requireLastExchange(world);
  const meta = (response.json as { readonly meta?: { readonly redirectUri?: string } } | undefined)?.meta;
  const target = response.headers["location"] ?? meta?.redirectUri;
  ok(target !== undefined, "The last response redirects nowhere.");
  return new URL(target);
}

/** The `id_token` of the last response. */
function idTokenOf(world: PlatformWorld): string {
  const body = requireLastExchange(world).response.json as { readonly id_token?: unknown };
  ok(typeof body.id_token === "string", "The response has no id_token.");
  return body.id_token;
}

Then("the response redirects to {string}", function (this: PlatformWorld, expected: string) {
  const url = redirectOf(this);
  strictEqual(`${url.origin}${url.pathname}`, interpolate(expected, this.values));
});

Then(
  "the redirect parameter {string} is {string}",
  function (this: PlatformWorld, name: string, expected: string) {
    strictEqual(redirectOf(this).searchParams.get(name), interpolate(expected, this.values));
  },
);

Then("the redirect has the parameter {string}", function (this: PlatformWorld, name: string) {
  ok(redirectOf(this).searchParams.has(name), `The redirect has no ${name}.`);
});

Then("the redirect has no parameter {string}", function (this: PlatformWorld, name: string) {
  ok(!redirectOf(this).searchParams.has(name), `The redirect has ${name}.`);
});

Then(
  "I remember the redirect parameter {string} as {string}",
  function (this: PlatformWorld, name: string, value: string) {
    const parameter = redirectOf(this).searchParams.get(name);
    ok(parameter !== null, `The redirect has no ${name}.`);
    this.values.set(value, parameter);
  },
);

Then(
  "the ID token claim {string} is {string}",
  function (this: PlatformWorld, claim: string, expected: string) {
    const value = decodeJwt(idTokenOf(this))[claim];
    strictEqual(
      typeof value === "string" ? value : JSON.stringify(value),
      interpolate(expected, this.values),
    );
  },
);

Then("the ID token has no claim {string}", function (this: PlatformWorld, claim: string) {
  ok(!(claim in decodeJwt(idTokenOf(this))), `The ID token has ${claim}.`);
});

Then(
  "the ID token verifies with the JWKS of tenant {string} for {string}",
  async function (this: PlatformWorld, alias: string, audience: string) {
    const tenant = requireTenant(this, alias);
    const token = idTokenOf(this);
    const jwks = await sendClientRequest({
      port: this.environment.service.port,
      client: this.client,
      request: { method: "GET", host: tenant.host, path: "/api/platform/v1/auth/oauth/jwks", headers: {} },
    });
    const keys = createLocalJWKSet(jwks.response.json as Parameters<typeof createLocalJWKSet>[0]);
    await jwtVerify(token, keys, {
      issuer: `http://${tenant.host}/`,
      audience: interpolate(audience, this.values),
      algorithms: ["RS256"],
    });
  },
);

Then("the response has no header {string}", function (this: PlatformWorld, name: string) {
  ok(!(name.toLowerCase() in requireLastExchange(this).response.headers), `The response has ${name}.`);
});

Then(
  "tenant {string} has no consent of {string}",
  async function (this: PlatformWorld, alias: string, user: string) {
    const userId = interpolate(user, this.values);
    await waitUntil(
      async () => {
        const document = await readAsOwner(this, {
          tenant: alias,
          path: `/api/platform/v1/organization/users/${userId}/authorized-applications`,
        });
        const applications = readJsonPointer(document, "/data");
        return Array.isArray(applications) && applications.length === 0 ? true : undefined;
      },
      { timeoutMs: 10_000, intervalMs: 500, description: `the consents of ${userId} to be deleted` },
    );
  },
);
