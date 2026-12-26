/**
 * @file `Given` steps for the session ID the gateway exchanges and the JWT
 * it gets for it.
 */
import { Given, Then } from "@cucumber/cucumber";
import { SESSION_COOKIE_NAMES } from "@fundusstack/server-sdk/http";
import { ok, strictEqual } from "node:assert/strict";
import { decodeJwt } from "jose";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { createTestClient } from "../../support/createTestClient.ts";
import { sendHttpsRequest } from "../../support/http/sendHttpsRequest.ts";
import { requirePrincipal } from "../../support/requirePrincipal.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** Exchanges a session ID, or the access token of a service account, for a JWT for the platform, as the gateway does with its client certificate. */
async function exchangeSession(
  world: PlatformWorld,
  input: { readonly host: string; readonly session: string; readonly type?: "session_id" | "access_token" },
): Promise<string> {
  const { host, session, type = "session_id" } = input;
  const { certificates, platform } = world.environment;
  const answer = await sendHttpsRequest({
    port: platform.port,
    // A bare host name is reached at `host:port`, as `sendClientRequest` sends it.
    host: host.includes(":") ? host : `${host}:${world.environment.service.port}`,
    method: "POST",
    path: "/api/platform/v1/auth/oauth/token",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      client_id: "service-gateway",
      subject_token: session,
      subject_token_type: `urn:${type === "session_id" ? "fundus" : "ietf"}:params:oauth:token-type:${type}`,
      audience: "platform",
    }).toString(),
    tls: { authorityFile: certificates.authorityFile, client: certificates.gateway },
  });
  const token = (answer.json as { readonly access_token?: unknown } | undefined)?.access_token;
  ok(answer.status === 200 && typeof token === "string", `The token exchange answered ${answer.status}.`);
  return token;
}

Given(
  "I remember the session of {string} in {string} as {string}",
  function (this: PlatformWorld, alias: string, tenant: string, name: string) {
    const { host } = requireTenant(this, tenant);
    const session = requirePrincipal(this, alias).client.cookies.get(host)?.get(SESSION_COOKIE_NAMES.user);
    ok(session !== undefined, `"${alias}" has no session in "${tenant}".`);
    this.values.set(name, session);
  },
);

Given(
  "{string} carries the gateway's JWT for the session of {string} in {string}",
  async function (this: PlatformWorld, alias: string, owner: string, tenant: string) {
    const { host } = requireTenant(this, tenant);
    const session = requirePrincipal(this, owner).client.cookies.get(host)?.get(SESSION_COOKIE_NAMES.user);
    ok(session !== undefined, `"${owner}" has no session in "${tenant}".`);
    const token = await exchangeSession(this, { host, session });
    this.principals.set(alias, {
      alias,
      email: requirePrincipal(this, owner).email,
      headers: { authorization: `Bearer ${token}` },
      client: createTestClient(),
    });
  },
);

Given(
  "{string} carries the gateway's JWT for the operator session",
  async function (this: PlatformWorld, alias: string) {
    const jars = [...requirePrincipal(this, alias).client.cookies];
    const jar = jars.find(([, cookies]) => cookies.has(SESSION_COOKIE_NAMES.operator));
    const session = jar?.[1].get(SESSION_COOKIE_NAMES.operator);
    ok(jar !== undefined && session !== undefined, `"${alias}" has no operator session.`);
    this.values.set(`${alias}.jwt`, await exchangeSession(this, { host: jar[0], session }));
  },
);

Given(
  "I remember the gateway's JWT for the access token of {string} in {string} as {string}",
  async function (this: PlatformWorld, account: string, tenant: string, name: string) {
    const session = this.values.get(`${account}.token`) ?? "";
    const { host } = requireTenant(this, tenant);
    this.values.set(name, await exchangeSession(this, { host, session, type: "access_token" }));
  },
);

Then(
  "the JWT {string} is valid for {int} seconds",
  function (this: PlatformWorld, name: string, seconds: number) {
    const { iat = 0, exp = 0 } = decodeJwt(this.values.get(name) ?? "");
    strictEqual(exp - iat, seconds);
  },
);
