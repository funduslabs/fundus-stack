/**
 * @file Steps in which people ask for sign-in codes in several browsers: a
 * browser has its cookies and a client address of its own. "I" is whoever
 * uses the browser in use; strangers each come with a new one.
 */
import { type DataTable, Given, Then, When } from "@cucumber/cucumber";
import { readJsonPointer } from "@fundusstack/testing-sdk/steps";
import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { createTestClient } from "../../support/createTestClient.ts";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { TestClient } from "../../support/interfaces/TestClient.ts";
import { serviceMailsOf } from "../../support/mail/serviceMailsOf.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
import { readLogEntries } from "../../support/readLogEntries.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { testBaseHost } from "../../support/testBaseHost.ts";

/** The browser of this name, a new one when the scenario has none yet. */
function browserOf(world: PlatformWorld, name: string): TestClient {
  const browser = world.browsers.get(name) ?? createTestClient();
  world.browsers.set(name, browser);
  return browser;
}

/** The address of an alias: its principal's, or the scenario address. */
function emailOf(world: PlatformWorld, alias: string): string {
  return world.principals.get(alias)?.email ?? mailAddressOf(alias, world.scenarioId);
}

/** The operator address, also of a replica of the scenario: that of the shared service, with its port. */
function operatorHostOf(world: PlatformWorld): string {
  return `${testBaseHost}:${world.environment.service.port}`;
}

/** Asks for a code in the browser in use; at the operator address without a tenant. */
async function askForCode(world: PlatformWorld, alias: string, tenant?: string): Promise<number> {
  const principalType = tenant === undefined ? "operator" : "user";
  world.pendingRequest = {
    headers: tenant === undefined ? { host: operatorHostOf(world) } : {},
    body: JSON.stringify({
      data: { type: "sign-ins", attributes: { email: emailOf(world, alias), principalType } },
    }),
  };
  const { response } = await sendScenarioRequest(world, {
    method: "POST",
    path: "/api/platform/v1/auth/sign-ins",
    ...(tenant === undefined ? {} : { tenant }),
  });
  if (response.status === 201) {
    const id = String(readJsonPointer(response.json, "/data/id"));
    world.values.set("signIn", id);
    const name = [...world.browsers].find(([, browser]) => browser === world.client)?.[0];
    if (name !== undefined) world.values.set(`${name}.signIn`, id);
  }
  return response.status;
}

/** Runs what sends one request in the browser at the replica of this name, for requests at the same moment. */
function sendAt<TResult>(
  world: PlatformWorld,
  at: { readonly browser: TestClient; readonly replica: string },
  send: () => Promise<TResult>,
): Promise<TResult> {
  const { client, servicePort } = world;
  world.client = at.browser;
  world.servicePort = Number(world.values.get(`${at.replica}.port`));
  // The request takes its browser and replica from the world before it first waits.
  const sent = send();
  world.client = client;
  if (servicePort === undefined) delete world.servicePort;
  else world.servicePort = servicePort;
  return sent;
}

/** Enters the emailed code for a sign-in. */
async function enterCode(
  world: PlatformWorld,
  input: { readonly code: string; readonly signIn: string; readonly tenant: string },
): Promise<number> {
  world.pendingRequest = {
    headers: {},
    body: JSON.stringify({ data: { type: "sign-in-codes", attributes: { code: input.code } } }),
  };
  const { response } = await sendScenarioRequest(world, {
    method: "POST",
    path: `/api/platform/v1/auth/sign-ins/${input.signIn}/verify-email-code`,
    tenant: input.tenant,
  });
  return response.status;
}

/** The mails with a code to an alias that the scenario's stand-in mail service received. */
function codesTo(world: PlatformWorld, alias: string): number {
  const to = emailOf(world, alias);
  const mails = serviceMailsOf(world).filter(
    ({ mail }) => mail.kind === "sign-in-code" && mail.recipient.address === to,
  );
  return new Set(mails.map(({ mail }) => mail.id)).size;
}

/** Lets as many strangers ask, each in a new browser, and returns the statuses. */
async function askAsStrangers(
  world: PlatformWorld,
  input: { readonly count: number; readonly alias: string; readonly tenant?: string },
): Promise<number[]> {
  const mine = world.client;
  const statuses: number[] = [];
  for (let index = 0; index < input.count; index += 1) {
    world.client = createTestClient();
    statuses.push(await askForCode(world, input.alias, input.tenant));
  }
  world.client = mine;
  return statuses;
}

Given("I use the browser {string}", function (this: PlatformWorld, name: string) {
  this.client = browserOf(this, name);
});

Given(
  "the browser {string} has a copy of the cookies of the browser {string}",
  function (this: PlatformWorld, name: string, source: string) {
    const cookies = [...browserOf(this, source).cookies].map(
      ([host, values]) => [host, new Map(values)] as const,
    );
    this.browsers.set(name, { ...createTestClient(), cookies: new Map(cookies) });
  },
);

Given(
  "the browser {string} sends its cookies of tenant {string} to tenant {string} too",
  function (this: PlatformWorld, name: string, source: string, target: string) {
    const { cookies } = browserOf(this, name);
    const values = cookies.get(requireTenant(this, source).host);
    cookies.set(requireTenant(this, target).host, new Map(values));
  },
);

Given(
  "the browser {string} sends its cookies of tenant {string} to the operator address too",
  function (this: PlatformWorld, name: string, source: string) {
    const { cookies } = browserOf(this, name);
    const values = cookies.get(requireTenant(this, source).host);
    cookies.set(operatorHostOf(this), new Map(values));
  },
);

Given("I remember the replica in use as {string}", function (this: PlatformWorld, name: string) {
  this.values.set(`${name}.port`, String(this.servicePort));
});

When(
  "at the same moment strangers ask for sign-in codes of {string} at the replica {string} and of {string} at the replica {string}, at tenant {string}",
  async function (
    this: PlatformWorld,
    one: string,
    oneReplica: string,
    other: string,
    otherReplica: string,
    tenant: string,
  ) {
    const statuses = await Promise.all([
      sendAt(this, { browser: createTestClient(), replica: oneReplica }, () => askForCode(this, one, tenant)),
      sendAt(this, { browser: createTestClient(), replica: otherReplica }, () =>
        askForCode(this, other, tenant),
      ),
    ]);
    deepStrictEqual(statuses, [201, 201]);
  },
);

When(
  "at the same moment the code {string} is entered in the browser {string} at the replica {string} and in the browser {string} at the replica {string}, at tenant {string}",
  async function (
    this: PlatformWorld,
    code: string,
    one: string,
    oneReplica: string,
    other: string,
    otherReplica: string,
    tenant: string,
  ) {
    const enter = (name: string, replica: string): Promise<number> =>
      sendAt(this, { browser: browserOf(this, name), replica }, () =>
        enterCode(this, { code, signIn: `{${name}.signIn}`, tenant }),
      );
    this.simultaneousStatuses = await Promise.all([enter(one, oneReplica), enter(other, otherReplica)]);
  },
);

Then("exactly one of the two signs in", function (this: PlatformWorld) {
  deepStrictEqual(
    [...this.simultaneousStatuses].sort((one, other) => one - other),
    [200, 422],
  );
});

When(
  "I ask {int} times for a sign-in code of {string} at tenant {string}, answered {int}",
  { timeout: 60_000 },
  async function (this: PlatformWorld, count: number, alias: string, tenant: string, status: number) {
    const statuses: number[] = [];
    for (let index = 0; index < count; index += 1) statuses.push(await askForCode(this, alias, tenant));
    deepStrictEqual(
      statuses,
      Array.from({ length: count }, () => status),
    );
  },
);

When(
  "strangers at these addresses ask for a sign-in code of {string} at tenant {string}, answered:",
  async function (this: PlatformWorld, alias: string, tenant: string, table: DataTable) {
    const mine = this.client;
    for (const [address = "", status] of table.raw()) {
      this.client = { ...createTestClient(), clientAddress: address };
      strictEqual(await askForCode(this, alias, tenant), Number(status), address);
    }
    this.client = mine;
  },
);

Then(
  "the stand-in mail service has one sign-in code to {string} and {string} together after {int} seconds",
  async function (this: PlatformWorld, one: string, other: string, seconds: number) {
    await sleep(seconds * 1000);
    strictEqual(codesTo(this, one) + codesTo(this, other), 1);
  },
);

Then(
  "the replicas of the scenario log {string} once at the level {string}",
  function (this: PlatformWorld, msg: string, level: string) {
    const entries = this.replicas.flatMap(({ logFile }) => readLogEntries(logFile));
    deepStrictEqual(
      entries.filter((entry) => entry["msg"] === msg).map((entry) => entry["level"]),
      [level],
    );
  },
);

When(
  "I ask for a sign-in code of {string} at tenant {string}",
  async function (this: PlatformWorld, alias: string, tenant: string) {
    await askForCode(this, alias, tenant);
  },
);

When(
  "I ask for a sign-in code of the operator {string}",
  async function (this: PlatformWorld, alias: string) {
    await askForCode(this, alias);
  },
);

When(
  "I enter the sign-in code {string} at tenant {string}",
  async function (this: PlatformWorld, code: string, tenant: string) {
    await enterCode(this, { code, signIn: "{signIn}", tenant });
  },
);

When(
  "{int} stranger(s) ask(s) for a sign-in code of {string} at tenant {string}, answered {int}",
  { timeout: 60_000 },
  async function (this: PlatformWorld, count: number, alias: string, tenant: string, status: number) {
    const statuses = await askAsStrangers(this, { count, alias, tenant });
    deepStrictEqual(
      statuses,
      Array.from({ length: count }, () => status),
    );
  },
);

When(
  "{int} stranger(s) ask(s) for a sign-in code of the operator {string}, answered {int}",
  { timeout: 60_000 },
  async function (this: PlatformWorld, count: number, alias: string, status: number) {
    const statuses = await askAsStrangers(this, { count, alias });
    deepStrictEqual(
      statuses,
      Array.from({ length: count }, () => status),
    );
  },
);

Then(
  "the stand-in mail service has these sign-in codes after {int} seconds:",
  { timeout: 60_000 },
  async function (this: PlatformWorld, seconds: number, table: DataTable) {
    await sleep(seconds * 1000);
    for (const [alias, count] of Object.entries(table.rowsHash())) {
      strictEqual(codesTo(this, alias), Number(count), `Codes to ${alias}`);
    }
  },
);

Then(
  "the cookie {string} of the response lasts at most {int} days",
  function (this: PlatformWorld, name: string, days: number) {
    const cookie = this.exchanges.at(-1)?.response.cookies.find((value) => value.startsWith(`${name}=`));
    const maxAge = Number(/Max-Age=(\d+)/u.exec(cookie ?? "")?.[1]);
    // It lasts almost as long, so it was not simply dropped.
    ok(maxAge <= days * 86_400 && maxAge > (days - 1) * 86_400, `The cookie is ${cookie}.`);
  },
);

Then("the response asks to wait at least {int} seconds", function (this: PlatformWorld, seconds: number) {
  const waits = Number(this.exchanges.at(-1)?.response.headers["retry-after"]);
  ok(waits >= seconds, `Retry-After is ${waits}.`);
});
