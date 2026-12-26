import { notStrictEqual, ok, strictEqual } from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { decodeJwt } from "jose";
import { interpolate, requireLastExchange, sendHttpRequest } from "@fundusstack/testing-sdk/steps";
import { type IFakePlatformWorld } from "@fundusstack/testing-sdk/fakes";
import { callPlatform } from "../support/callPlatform.ts";
import { exchangeProductJwt } from "../support/exchangeProductJwt.ts";
import { requestProductCredential } from "../support/requestProductCredential.ts";
import { sampleClientSecret } from "../support/sampleClientSecret.ts";

When(
  "the product calls {word} {string} on the platform for {string} with:",
  async function (
    this: IFakePlatformWorld,
    method: string,
    path: string,
    organization: string,
    body: string,
  ) {
    const token = await requestProductCredential({
      fakePlatform: this.fakePlatform,
      clientSecret: sampleClientSecret,
      tenantId: interpolate(`{${organization}}`, this.values),
    });
    await callPlatform(this, { method, path, token, body });
  },
);

When(
  "the product calls {word} {string} on the platform as {string} for {string} with:",
  async function (
    this: IFakePlatformWorld,
    method: string,
    path: string,
    contentType: string,
    organization: string,
    body: string,
  ) {
    const token = await requestProductCredential({
      fakePlatform: this.fakePlatform,
      clientSecret: sampleClientSecret,
      tenantId: interpolate(`{${organization}}`, this.values),
    });
    await callPlatform(this, { method, path, token, body, headers: { "content-type": contentType } });
  },
);

When(
  "the product calls {word} {string} on the platform for {string}",
  async function (this: IFakePlatformWorld, method: string, path: string, organization: string) {
    const token = await requestProductCredential({
      fakePlatform: this.fakePlatform,
      clientSecret: sampleClientSecret,
      tenantId: interpolate(`{${organization}}`, this.values),
    });
    await callPlatform(this, { method, path, token });
  },
);

When(
  "the product calls {word} {string} on the platform with the JWT of {string} and:",
  async function (this: IFakePlatformWorld, method: string, path: string, name: string, body: string) {
    await callPlatform(this, { method, path, token: await exchangedJwtOf(this, name), body });
  },
);

When(
  "the product calls {word} {string} on the platform with the JWT of {string}",
  async function (this: IFakePlatformWorld, method: string, path: string, name: string) {
    await callPlatform(this, { method, path, token: await exchangedJwtOf(this, name) });
  },
);

Given("the product holds a JWT of {string}", async function (this: IFakePlatformWorld, name: string) {
  await exchangedJwtOf(this, name);
});

When(
  "the product sends on the JWT it received for {string} with {word} {string}",
  async function (this: IFakePlatformWorld, name: string, method: string, path: string) {
    await callPlatform(this, { method, path, token: await receivedJwtOf(this, name) });
  },
);

When(
  "the product calls {word} {string} on the platform with the key {string} for {string} with:",
  async function (
    this: IFakePlatformWorld,
    method: string,
    path: string,
    key: string,
    organization: string,
    body: string,
  ) {
    const token = await requestProductCredential({
      fakePlatform: this.fakePlatform,
      clientSecret: sampleClientSecret,
      tenantId: interpolate(`{${organization}}`, this.values),
    });
    await callPlatform(this, { method, path, token, body, headers: { "idempotency-key": key } });
  },
);

Then(
  "the product gets no credential for {string}",
  async function (this: IFakePlatformWorld, organization: string) {
    const refusal = await requestProductCredential({
      fakePlatform: this.fakePlatform,
      clientSecret: sampleClientSecret,
      tenantId: interpolate(`{${organization}}`, this.values),
    }).then(
      (token) => `A credential was issued: ${token}`,
      (error: unknown) => (error instanceof Error ? error.message : String(error)),
    );
    ok(refusal.startsWith("No credential: 400") && refusal.includes("invalid_target"), refusal);
  },
);

Given(
  "{int} notebooks of {string} exist",
  async function (this: IFakePlatformWorld, count: number, organization: string) {
    const tenantId = interpolate(`{${organization}}`, this.values);
    await this.fakePlatform.writeRelationships(
      Array.from({ length: count }, (_notebook, index) => ({
        resource: { type: "notes/notebook", id: `01900000-001e-7627-856c-6b0000000000${index}` },
        relation: "tenant",
        subject: { type: "tenant", id: tenantId },
      })),
    );
  },
);

When(
  "the products of {string} and {string} claim {string} at the same time",
  async function (this: IFakePlatformWorld, first: string, second: string, resource: string) {
    const claims = [first, second].map(async (organization) => {
      const tenantId = interpolate(`{${organization}}`, this.values);
      const token = await requestProductCredential({
        fakePlatform: this.fakePlatform,
        clientSecret: sampleClientSecret,
        tenantId,
      });
      return callPlatform(this, {
        method: "POST",
        path: "/api/platform/v1/authz/relationship-updates",
        token,
        body: JSON.stringify({
          data: {
            type: "relationship-updates",
            attributes: {
              updates: [
                {
                  operation: "touch",
                  relationship: { resource, relation: "tenant", subject: `tenant:${tenantId}` },
                },
              ],
            },
          },
        }),
      });
    });
    await Promise.all(claims);
  },
);

Then(
  "the last two responses came over different connections to the product",
  function (this: IFakePlatformWorld) {
    const connections = this.exchanges
      .slice(-2)
      .map((exchange) => exchange.response.headers["x-sample-connection"]);
    strictEqual(connections.length, 2, "Two responses are needed.");
    ok(
      connections.every((connection) => connection !== undefined),
      "Both responses must come from the product.",
    );
    notStrictEqual(connections[0], connections[1], `Both came over the connection ${connections[0]}.`);
  },
);

Then("exactly one of the last two responses is {int}", function (this: IFakePlatformWorld, status: number) {
  const statuses = this.exchanges.slice(-2).map((exchange) => exchange.response.status);
  strictEqual(statuses.filter((value) => value === status).length, 1, `Got ${statuses.join(", ")}.`);
});

When(
  "the product exchanges the JWT of {string} for a JWT of {string}",
  async function (this: IFakePlatformWorld, name: string, audience: string) {
    const principal = this.principals.get(name);
    if (principal === undefined) throw new Error(`No principal ${name}.`);
    const subjectToken = await this.fakePlatform.mintProductJwt({ principalId: principal.id });
    await sendTokenRequest(this, {
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      subject_token: subjectToken,
      subject_token_type: "urn:ietf:params:oauth:token-type:access_token",
      audience,
    });
  },
);

When(
  "the product exchanges its own JWT for {string} for a JWT of {string}",
  async function (this: IFakePlatformWorld, organization: string, audience: string) {
    const subjectToken = await requestProductCredential({
      fakePlatform: this.fakePlatform,
      clientSecret: sampleClientSecret,
      tenantId: interpolate(`{${organization}}`, this.values),
    });
    await sendTokenRequest(this, {
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      subject_token: subjectToken,
      subject_token_type: "urn:ietf:params:oauth:token-type:access_token",
      audience,
    });
  },
);

When(
  "the product asks for its own JWT for {string} for a JWT of {string}",
  async function (this: IFakePlatformWorld, organization: string, audience: string) {
    await sendTokenRequest(this, {
      grant_type: "client_credentials",
      resource: `urn:fundus:tenant:${interpolate(`{${organization}}`, this.values)}`,
      audience,
    });
  },
);

Then(
  "the issued JWT has the claim {string} {string}",
  function (this: IFakePlatformWorld, name: string, expected: string) {
    const claim = issuedClaimsOf(this)[name];
    strictEqual(
      typeof claim === "string" ? claim : JSON.stringify(claim),
      interpolate(expected, this.values),
    );
  },
);

Then("the issued JWT has no claim {string}", function (this: IFakePlatformWorld, name: string) {
  strictEqual(issuedClaimsOf(this)[name], undefined);
});

When(
  "the product calls {word} {string} on the platform with the issued JWT and:",
  async function (this: IFakePlatformWorld, method: string, path: string, body: string) {
    await callPlatform(this, { method, path, token: issuedTokenOf(this), body });
  },
);

/** Sends a form to the fake platform's token endpoint as the sample product and records the exchange. */
async function sendTokenRequest(world: IFakePlatformWorld, form: Record<string, string>): Promise<void> {
  const request = {
    method: "POST",
    host: new URL(world.fakePlatform.url).host,
    path: "/api/platform/v1/auth/oauth/token",
    headers: {
      authorization: `Basic ${btoa(`${world.fakePlatform.productSlug}:${sampleClientSecret}`)}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams(form).toString(),
  };
  const response = await sendHttpRequest({ port: world.fakePlatform.port, ...request });
  world.recordExchange({ request, response });
}

/** The access token of the last response, which must be a token response. */
function issuedTokenOf(world: IFakePlatformWorld): string {
  const token = (requireLastExchange(world).response.json as { readonly access_token?: unknown } | undefined)
    ?.access_token;
  if (typeof token !== "string") throw new Error("The last response issued no token.");
  return token;
}

/** The claims of the access token of the last response. */
function issuedClaimsOf(world: IFakePlatformWorld): Readonly<Record<string, unknown>> {
  return decodeJwt(issuedTokenOf(world));
}

/** A JWT the fake platform's proxy minted for the sample product for the principal `name`. */
async function receivedJwtOf(world: IFakePlatformWorld, name: string): Promise<string> {
  const principal = world.principals.get(name);
  if (principal === undefined) throw new Error(`No principal ${name}.`);
  return world.fakePlatform.mintProductJwt({ principalId: principal.id });
}

/**
 * The JWT of the platform the sample product got for `name` by token
 * exchange, exchanged once per scenario so it outlives a later change of the
 * organisation.
 */
async function exchangedJwtOf(world: IFakePlatformWorld, name: string): Promise<string> {
  const key = `exchanged JWT of ${name}`;
  const held = world.values.get(key);
  if (held !== undefined) return held;
  const token = await exchangeProductJwt({
    fakePlatform: world.fakePlatform,
    clientSecret: sampleClientSecret,
    subjectToken: await receivedJwtOf(world, name),
  });
  world.values.set(key, token);
  return token;
}
