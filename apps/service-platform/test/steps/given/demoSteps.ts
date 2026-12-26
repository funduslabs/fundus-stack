/**
 * @file Steps of the service that manages the demos
 * (`platform.demos.service`, slug `demo`): it calls the scenario's platform at
 * its internal address, with a JWT for the installation or in the name of an
 * invented person of a demo it fills.
 */
import { type DataTable, Given, Then, When } from "@cucumber/cucumber";
import { findFreePort } from "@fundusstack/testing-sdk/environment";
import {
  formatExchange,
  type IHttpExchange,
  interpolate,
  readJsonPointer,
} from "@fundusstack/testing-sdk/steps";
import { deepEqual, equal } from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { sendAtOnce } from "../../support/http/sendAtOnce.ts";
import { sendToInternalAddress } from "../../support/http/sendToInternalAddress.ts";
import { createTestClient } from "../../support/createTestClient.ts";
import { callAsDemoService } from "../../support/demos/callAsDemoService.ts";
import { changeDemo } from "../../support/demos/changeDemo.ts";
import { demoServiceSettings } from "../../support/demos/demoServiceSettings.ts";
import { signDemoAssertion } from "../../support/demos/signDemoAssertion.ts";
import { requestDemoToken } from "../../support/demos/requestDemoToken.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import { startInternalReplica } from "../../support/service/startInternalReplica.ts";
import { startReplicaBehindGateway } from "../../support/service/startReplicaBehindGateway.ts";

/** The person of an alias in a tenant, whose id the scenario remembers. */
function personOf(world: PlatformWorld, alias: string, tenant: string) {
  return { userId: world.values.get(`${alias}.id`) ?? "", tenantId: requireTenant(world, tenant).id };
}

/**
 * Sends the same request many times at once, and meanwhile lets the product
 * `notes` get a JWT for a customer from the same platform, which needs the
 * database as well.
 */
async function sendWhileServing(
  world: PlatformWorld,
  input: {
    readonly count: number;
    readonly customer: string;
    readonly send: () => Promise<IHttpExchange>;
  },
): Promise<void> {
  await sendAtOnce(world, {
    count: input.count,
    send: input.send,
    sendMeanwhile: async () => {
      const { response } = await sendToInternalAddress(world, {
        method: "POST",
        path: "/api/platform/v1/auth/oauth/token",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          authorization: `Basic ${Buffer.from("notes:notes-test-secret").toString("base64")}`,
        },
        body: `grant_type=client_credentials&resource=urn:fundus:tenant:${requireTenant(world, input.customer).id}`,
      });
      equal(response.status, 200, response.text);
    },
  });
}

/** Two weeks from now, the end date of the demos of the scenarios. */
function inTwoWeeks(): string {
  return new Date(Date.now() + 14 * 86_400_000).toISOString();
}

Given("the platform has a service for demos", { timeout: 90_000 }, async function (this: PlatformWorld) {
  await startInternalReplica(this, demoServiceSettings());
});

Given(
  "the platform has a service for demos and waits {string} for the end of a request",
  { timeout: 90_000 },
  async function (this: PlatformWorld, requestBody: string) {
    await startInternalReplica(this, [
      ...demoServiceSettings(),
      { path: ["platform", "durations", "requestBody"], value: requestBody },
    ]);
  },
);

Given(
  "the platform has a service for demos below the domain {string} and its operators at {string}",
  { timeout: 90_000 },
  async function (this: PlatformWorld, domain: string, operatorAddress: string) {
    await startInternalReplica(this, [
      ...demoServiceSettings(),
      { path: ["platform", "demos", "baseDomain"], value: interpolate(domain, this.values) },
      { path: ["platform", "operatorAddress"], value: interpolate(operatorAddress, this.values) },
    ]);
  },
);

Given(
  "the demos of the installation are below the domain {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, domain: string) {
    // Its addresses have a port of their own, which is `{servicePort}` from now on, so operators reach it too.
    const gatewayPort = await findFreePort();
    this.values.set("servicePort", String(gatewayPort));
    const value = interpolate(domain, this.values);
    this.values.set("demoDomain", value);
    await startReplicaBehindGateway(this, {
      name: `demo-domain-${this.scenarioId}`,
      config: { settings: [{ path: ["platform", "demos", "baseDomain"], value }] },
      readyTimeoutMs: 120_000,
      gatewayPort,
    });
  },
);

Given(
  'the installation reports clicks on "Talk to us"',
  { timeout: 150_000 },
  async function (this: PlatformWorld) {
    const prometheusPort = await findFreePort();
    await startReplicaBehindGateway(this, {
      prometheusPort,
      name: `demo-contact-${this.scenarioId}`,
      config: { settings: [{ path: ["platform", "demos"], value: { shouldReportContact: true } }] },
      readyTimeoutMs: 120_000,
    });
    this.replicaMetricsUrls.push(`http://127.0.0.1:${prometheusPort}/metrics`);
  },
);

/**
 * Creates one tenant per row (`kind` `demo` or `tenant`, `slug` and
 * optionally `host`) and compares the answer: the address of a created
 * tenant, or the code of the error.
 */
Then(
  "{string} creating these tenants is answered with:",
  { timeout: 60_000 },
  async function (this: PlatformWorld, operator: string, table: DataTable) {
    for (const { kind, slug, host, status, answer = "" } of table.hashes()) {
      const attributes = {
        name: "Side by side",
        slug,
        ownerEmail: mailAddressOf("owner", this.scenarioId),
        ...(host === "" ? {} : { host }),
        ...(kind === "demo" ? { isDemo: true, expiresAt: inTwoWeeks() } : {}),
      };
      this.pendingRequest = {
        ...this.pendingRequest,
        body: JSON.stringify({ data: { type: "tenants", attributes } }),
      };
      const exchange = await sendScenarioRequest(this, {
        principal: operator,
        method: "POST",
        path: "/api/platform/v1/tenants",
      });
      const { response } = exchange;
      equal(String(response.status), status, formatExchange(exchange));
      const pointer = response.status === 201 ? "/data/attributes/host" : "/errors/0/code";
      equal(
        readJsonPointer(response.json, pointer),
        interpolate(answer, this.values),
        formatExchange(exchange),
      );
    }
  },
);

Given(
  "the service for demos created the demo {string} with the invented owner {string}",
  async function (this: PlatformWorld, alias: string, owner: string) {
    const slug = `${alias.toLowerCase()}-${this.scenarioId}`;
    const email = `${owner}.${this.scenarioId}@example.com`;
    const { response } = await callAsDemoService(
      this,
      {
        method: "POST",
        path: "/api/platform/v1/demo-tenants",
        headers: { "idempotency-key": slug },
        body: JSON.stringify({
          data: {
            type: "demo-tenants",
            attributes: {
              name: alias,
              slug,
              expiresAt: inTwoWeeks(),
              exampleOwner: { email, displayName: owner },
            },
          },
        }),
      },
      201,
    );
    const id = String(readJsonPointer(response.json, "/data/id"));
    const host = String(readJsonPointer(response.json, "/data/attributes/host"));
    this.tenants.set(alias, { id, alias, slug, host });
    for (const [name, value] of Object.entries({ id, slug, host }))
      this.values.set(`${alias}.${name}`, value);
    this.values.set(
      `${owner}.id`,
      String(readJsonPointer(response.json, "/data/relationships/exampleOwner/data/id")),
    );
    this.values.set(`${owner}.email`, email);
    this.principals.set(owner, { alias: owner, email, headers: {}, client: createTestClient() });
  },
);

Given(
  "the service for demos ended the filling of {string}",
  async function (this: PlatformWorld, alias: string) {
    await changeDemo(this, { alias, attributes: { phase: "closing" }, expectedStatus: 200 });
  },
);

When(
  "the service for demos hands {string} over to {string}",
  async function (this: PlatformWorld, alias: string, owner: string) {
    const email = mailAddressOf(owner, this.scenarioId);
    this.values.set(`${owner}.email`, email);
    this.principals.set(owner, { alias: owner, email, headers: {}, client: createTestClient() });
    const { response } = await changeDemo(this, {
      alias,
      attributes: { phase: "handed_over", expiresAt: inTwoWeeks(), owner: { email, displayName: owner } },
    });
    if (response.status === 200)
      this.tenants.set(alias, { ...requireTenant(this, alias), ownerAlias: owner });
  },
);

When(
  "the service for demos changes {string} to {string}",
  async function (this: PlatformWorld, alias: string, attributes: string) {
    await changeDemo(this, { alias, attributes: JSON.parse(attributes) as object });
  },
);

When(
  "the service for demos sends {word} {string}",
  async function (this: PlatformWorld, method: string, path: string) {
    const { headers, body } = this.pendingRequest;
    this.pendingRequest = { headers: {} };
    await callAsDemoService(this, { method, path, headers, ...(body === undefined ? {} : { body }) });
  },
);

When(
  "the service for demos asks for a JWT for {string} signed with the key {string}",
  async function (this: PlatformWorld, resource: string, key: string) {
    await requestDemoToken(this, { resource, key });
  },
);

When(
  "the service for demos asks for a JWT of {string} in {string} for {string}",
  async function (this: PlatformWorld, person: string, tenant: string, audience: string) {
    await requestDemoToken(this, { person: personOf(this, person, tenant), audience });
  },
);

Given(
  "the service for demos acts as {string} in {string}",
  async function (this: PlatformWorld, person: string, tenant: string) {
    const { response } = await requestDemoToken(this, { person: personOf(this, person, tenant) });
    equal(response.status, 200, response.text);
    const token = String(readJsonPointer(response.json, "/access_token"));
    this.values.set(`${person}.token`, token);
    this.pendingRequest = {
      ...this.pendingRequest,
      headers: { ...this.pendingRequest.headers, authorization: `Bearer ${token}` },
    };
  },
);

When(
  "the filling of {string} ended long enough ago to hand it over",
  { timeout: 45_000 },
  async function (this: PlatformWorld, alias: string) {
    const { response } = await callAsDemoService(
      this,
      { method: "GET", path: `/api/platform/v1/demo-tenants/${requireTenant(this, alias).id}` },
      200,
    );
    const allowedAt = Date.parse(
      String(readJsonPointer(response.json, "/data/attributes/handOverAllowedAt")),
    );
    // Half a second more, for the clocks of the test and of the database.
    await delay(Math.max(0, allowedAt - Date.now()) + 500);
  },
);

Given(
  "a platform without a service for demos starts on the same installation",
  { timeout: 90_000 },
  async function (this: PlatformWorld) {
    const { internalTls } = this;
    await startInternalReplica(this);
    // The scenario goes on calling the platform that still names the service.
    if (internalTls !== undefined) this.internalTls = internalTls;
  },
);

Given(
  "I remember an assertion of the service for demos for the address of {string} as {string}",
  async function (this: PlatformWorld, tenant: string, name: string) {
    const address = `http://${requireTenant(this, tenant).host}/`;
    this.values.set(name, await signDemoAssertion(this, { address }));
  },
);

Given(
  "I remember an assertion of the service for demos as {string}",
  async function (this: PlatformWorld, name: string) {
    this.values.set(name, await signDemoAssertion(this, {}));
  },
);

Then(
  "the scenario called exactly the operations {string} for demos",
  function (this: PlatformWorld, operationIds: string) {
    const called = this.exchanges.flatMap(({ operation }) =>
      operation?.path.startsWith("/api/platform/v1/demo-tenants") === true ? [operation.operationId] : [],
    );
    deepEqual([...new Set(called)].toSorted(), operationIds.split(",").toSorted());
  },
);

When(
  "{int} requests at once ask for a JWT of {string} in {string} for {string}, while {string} is served",
  async function (
    this: PlatformWorld,
    count: number,
    person: string,
    tenant: string,
    audience: string,
    customer: string,
  ) {
    const input = { person: personOf(this, person, tenant), audience };
    await sendWhileServing(this, { count, customer, send: () => requestDemoToken(this, input) });
  },
);

When(
  "{int} requests at once send {word} {string} as {string} in {string}, while {string} is served",
  async function (
    this: PlatformWorld,
    count: number,
    method: string,
    path: string,
    person: string,
    tenant: string,
    customer: string,
  ) {
    const token = await requestDemoToken(this, { person: personOf(this, person, tenant) });
    equal(token.response.status, 200, token.response.text);
    const authorization = `Bearer ${String(readJsonPointer(token.response.json, "/access_token"))}`;
    const { headers, body } = this.pendingRequest;
    this.pendingRequest = { headers: {} };
    const call = {
      method,
      path,
      headers: { ...headers, authorization },
      ...(body === undefined ? {} : { body }),
    };
    await sendWhileServing(this, { count, customer, send: () => sendToInternalAddress(this, call) });
  },
);

When(
  '{string} reports {int} clicks on "Talk to us" at {string} in {string}',
  async function (this: PlatformWorld, principal: string, count: number, feature: string, tenant: string) {
    this.simultaneousStatuses = [];
    for (let click = 0; click < count; click += 1) {
      this.pendingRequest = {
        headers: { "content-type": "application/vnd.api+json" },
        body: JSON.stringify({ data: { type: "demo-contact-requests", attributes: { feature } } }),
      };
      const { response } = await sendScenarioRequest(this, {
        principal,
        method: "POST",
        path: "/api/platform/v1/organization/demo-contact-requests",
        tenant,
      });
      this.simultaneousStatuses = [...this.simultaneousStatuses, response.status];
    }
  },
);
