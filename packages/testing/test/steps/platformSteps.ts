import { notStrictEqual, ok, strictEqual } from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import { interpolate, type FakePlatformWorld } from "@fundusstack/testing";
import { callPlatform } from "../support/callPlatform.ts";
import { requestProductCredential } from "../support/requestProductCredential.ts";
import { sampleClientSecret } from "../support/sampleClientSecret.ts";

When(
  "the product calls {word} {string} on the platform for {string} with:",
  async function (this: FakePlatformWorld, method: string, path: string, organization: string, body: string) {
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
    this: FakePlatformWorld,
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
  async function (this: FakePlatformWorld, method: string, path: string, organization: string) {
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
  async function (this: FakePlatformWorld, method: string, path: string, name: string, body: string) {
    const principal = this.principals.get(name);
    if (principal === undefined) throw new Error(`No principal ${name}.`);
    const token = await this.fakePlatform.mintProductJwt({ principalId: principal.id });
    await callPlatform(this, { method, path, token, body });
  },
);

When(
  "the product calls {word} {string} on the platform with the JWT of {string}",
  async function (this: FakePlatformWorld, method: string, path: string, name: string) {
    const principal = this.principals.get(name);
    if (principal === undefined) throw new Error(`No principal ${name}.`);
    const token = await this.fakePlatform.mintProductJwt({ principalId: principal.id });
    await callPlatform(this, { method, path, token });
  },
);

When(
  "the product calls {word} {string} on the platform with the key {string} for {string} with:",
  async function (
    this: FakePlatformWorld,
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
  async function (this: FakePlatformWorld, organization: string) {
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
  async function (this: FakePlatformWorld, count: number, organization: string) {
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
  async function (this: FakePlatformWorld, first: string, second: string, resource: string) {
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
  function (this: FakePlatformWorld) {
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

Then("exactly one of the last two responses is {int}", function (this: FakePlatformWorld, status: number) {
  const statuses = this.exchanges.slice(-2).map((exchange) => exchange.response.status);
  strictEqual(statuses.filter((value) => value === status).length, 1, `Got ${statuses.join(", ")}.`);
});
