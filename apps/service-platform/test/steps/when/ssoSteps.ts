/**
 * @file `When` steps of single sign-on as the browser does it: start one
 * (`POST /auth/sign-ins` with `method: sso`), and come back from the
 * scenario's identity provider to `GET /auth/sso/callback`. The test plays
 * the provider's login page: it makes the code from the authorization
 * request of the last start (`{sso.redirectUri}`), with the claims a
 * scenario gives, which the provider puts into its ID token.
 */
import { type DataTable, When } from "@cucumber/cucumber";
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { equal, ok } from "node:assert/strict";
import { createTestClient } from "../../support/createTestClient.ts";
import { sendClientRequest } from "../../support/http/sendClientRequest.ts";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** The path of the callback. */
const CALLBACK = "/api/platform/v1/auth/sso/callback";

/** What the browser brings back from the provider. */
interface Return {
  readonly subject?: string;
  readonly claims?: Readonly<Record<string, unknown>>;
  readonly isBadlySigned?: boolean;
  readonly state?: string;
  readonly error?: string;
}

/** Starts a single sign-on as the scenario's browser and remembers its authorization request. */
async function startSso(
  world: PlatformWorld,
  input: { readonly provider: string; readonly tenant: string; readonly returnTo?: string },
): Promise<void> {
  const attributes = {
    method: "sso",
    identityProviderId: world.values.get(input.provider) ?? input.provider,
    ...(input.returnTo === undefined ? {} : { returnTo: input.returnTo }),
  };
  world.pendingRequest = {
    headers: world.pendingRequest.headers,
    body: JSON.stringify({ data: { type: "sign-ins", attributes } }),
  };
  const exchange = await sendScenarioRequest(world, {
    method: "POST",
    path: "/api/platform/v1/auth/sign-ins",
    tenant: input.tenant,
  });
  const meta = (exchange.response.json as { readonly meta?: { readonly redirectUri?: string } } | undefined)
    ?.meta;
  if (meta?.redirectUri !== undefined) world.values.set("sso.redirectUri", meta.redirectUri);
  world.values.set("sso.tenant", input.tenant);
}

/** A claim of a data table: `true`, `false`, numbers and JSON arrays as such, everything else a string. */
function claimValueOf(world: PlatformWorld, text: string): unknown {
  const value = interpolate(text, world.values);
  if (value === "true" || value === "false") return value === "true";
  if (/^\d+$/u.test(value)) return Number(value);
  return value.startsWith("[") ? JSON.parse(value) : value;
}

/** The path of the callback the provider sends the browser to. */
function callbackPathOf(world: PlatformWorld, input: Return): string {
  const redirectUri = world.values.get("sso.redirectUri");
  ok(redirectUri !== undefined, "The scenario started no single sign-on.");
  const request = new URL(redirectUri).searchParams;
  const state = input.state ?? request.get("state") ?? "";
  if (input.error !== undefined) return `${CALLBACK}?${new URLSearchParams({ error: input.error, state })}`;
  const clientId = request.get("client_id") ?? "";
  const code = {
    clientId,
    clientSecret: world.values.get(`client:${clientId}`),
    redirectUri: request.get("redirect_uri"),
    codeChallenge: request.get("code_challenge"),
    badSignature: input.isBadlySigned === true,
    claims: { sub: input.subject, nonce: request.get("nonce"), ...input.claims },
  };
  const encoded = Buffer.from(JSON.stringify(code)).toString("base64url");
  return `${CALLBACK}?${new URLSearchParams({ code: encoded, state })}`;
}

/** Comes back from the provider as the scenario's browser. */
async function comeBack(world: PlatformWorld, input: Return): Promise<void> {
  const path = callbackPathOf(world, input);
  world.values.set("sso.callback", path);
  await sendScenarioRequest(world, { method: "GET", path, tenant: world.values.get("sso.tenant") ?? "" });
}

When(
  "I start a single sign-on with {string} to tenant {string}",
  async function (this: PlatformWorld, provider: string, tenant: string) {
    await startSso(this, { provider, tenant });
  },
);

When(
  "I start a single sign-on with {string} to tenant {string} returning to {string}",
  async function (this: PlatformWorld, provider: string, tenant: string, returnTo: string) {
    await startSso(this, { provider, tenant, returnTo });
  },
);

When(
  "I come back from the identity provider as {string}",
  async function (this: PlatformWorld, subject: string) {
    await comeBack(this, { subject });
  },
);

/** The claims of a data table. */
function claimsOf(world: PlatformWorld, table: DataTable): Readonly<Record<string, unknown>> {
  return Object.fromEntries(
    Object.entries(table.rowsHash()).map(([name, value]) => [name, claimValueOf(world, value)]),
  );
}

When(
  "I come back from the identity provider as {string} with the claims:",
  async function (this: PlatformWorld, subject: string, table: DataTable) {
    await comeBack(this, { subject, claims: claimsOf(this, table) });
  },
);

When(
  "I come back from the identity provider as {string} with a bad signature",
  async function (this: PlatformWorld, subject: string) {
    await comeBack(this, { subject, isBadlySigned: true });
  },
);

When(
  "I come back from the identity provider as {string} with the state {string}",
  async function (this: PlatformWorld, subject: string, state: string) {
    await comeBack(this, { subject, state });
  },
);

When(
  "I come back from the identity provider with the error {string}",
  async function (this: PlatformWorld, error: string) {
    await comeBack(this, { error });
  },
);

When("I come back from the identity provider again", async function (this: PlatformWorld) {
  const path = this.values.get("sso.callback");
  ok(path !== undefined, "The scenario never came back from the identity provider.");
  await sendScenarioRequest(this, { method: "GET", path, tenant: this.values.get("sso.tenant") ?? "" });
});

When(
  "another browser comes back from the identity provider as {string}",
  async function (this: PlatformWorld, subject: string) {
    const exchange = await sendClientRequest({
      port: this.environment.service.port,
      client: createTestClient(),
      request: {
        method: "GET",
        host: requireTenant(this, this.values.get("sso.tenant") ?? "").host,
        path: callbackPathOf(this, { subject }),
        headers: {},
      },
    });
    this.exchanges.push(exchange);
  },
);

When(
  "another browser that started a single sign-on with {string} comes back from the identity provider as {string} with the claims:",
  async function (this: PlatformWorld, provider: string, subject: string, table: DataTable) {
    const client = createTestClient();
    const host = requireTenant(this, this.values.get("sso.tenant") ?? "").host;
    const port = this.environment.service.port;
    const attributes = { method: "sso", identityProviderId: this.values.get(provider) ?? provider };
    const started = await sendClientRequest({
      port,
      client,
      request: {
        method: "POST",
        host,
        path: "/api/platform/v1/auth/sign-ins",
        headers: { "content-type": "application/vnd.api+json" },
        body: JSON.stringify({ data: { type: "sign-ins", attributes } }),
      },
    });
    equal(started.response.status, 201, "The other browser could not start a single sign-on.");
    // It sends its own interaction cookie with the code and state of the scenario's browser.
    const exchange = await sendClientRequest({
      port,
      client,
      request: {
        method: "GET",
        host,
        path: callbackPathOf(this, { subject, claims: claimsOf(this, table) }),
        headers: {},
      },
    });
    this.exchanges.push(exchange);
  },
);
