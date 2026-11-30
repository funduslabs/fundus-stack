/**
 * @file `Then` steps on OAuth redirects, ID tokens and how OAuth secrets
 * are stored.
 */
import { equal, ok, strictEqual } from "node:assert/strict";
import { createHash } from "node:crypto";
import { Then } from "@cucumber/cucumber";
import { createLocalJWKSet, decodeJwt, jwtVerify } from "jose";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { queryAsTenant } from "../../support/database/queryAsTenant.ts";
import { sendClientRequest } from "../../support/http/sendClientRequest.ts";
import { interpolate } from "../../support/http/interpolate.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireLastExchange } from "../../support/requireLastExchange.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { waitUntil } from "../../support/waitUntil.ts";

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

/** SHA-256 of a secret as the service stores it. */
function hashOf(secret: string): string {
  return createHash("sha256").update(secret, "utf8").digest("base64url");
}

Then(
  "tenant {string} stores the OAuth tokens only as hashes",
  async function (this: PlatformWorld, alias: string) {
    const body = requireLastExchange(this).response.json as {
      readonly access_token: string;
      readonly refresh_token: string;
    };
    const secrets = [body.access_token, body.refresh_token];
    const rows = await queryAsTenant(
      { url: applicationUrl(this), tenantId: requireTenant(this, alias).id },
      (transaction) =>
        transaction<{ row: string }[]>`select row_to_json(t)::text as row from platform.oauth_token t
          where token_hash in ${transaction(secrets.map(hashOf))}`,
    );
    equal(rows.length, 2);
    for (const row of rows)
      ok(!secrets.some((secret) => row.row.includes(secret)), "A token is stored in plain text.");
  },
);

Then(
  "tenant {string} stores the client secret of {string} only as its hash",
  async function (this: PlatformWorld, alias: string, application: string) {
    const secret = this.values.get(`${application}.secret`) ?? "";
    const rows = await queryAsTenant(
      { url: applicationUrl(this), tenantId: requireTenant(this, alias).id },
      (transaction) =>
        transaction<{ secretHash: string; row: string }[]>`select client_secret_hash as "secretHash",
          row_to_json(t)::text as row from platform.oauth_application t
          where id = ${this.values.get(`${application}.clientId`) ?? ""}`,
    );
    equal(rows[0]?.secretHash, hashOf(secret));
    ok(!(rows[0]?.row ?? "").includes(secret), "The client secret is stored in plain text.");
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
        const rows = await queryAsTenant(
          { url: applicationUrl(this), tenantId: requireTenant(this, alias).id },
          (transaction) =>
            transaction<{ id: string }[]>`select id from platform.oauth_consent where user_id = ${userId}`,
        );
        return rows.length === 0 ? true : undefined;
      },
      { timeoutMs: 10_000, description: `the consents of ${userId} to be deleted` },
    );
  },
);
