/**
 * @file Steps in which people ask for sign-in codes in several browsers: a
 * browser has its cookies and a client address of its own. "I" is whoever
 * uses the browser in use; strangers each come with a new one.
 */
import { type DataTable, Given, Then, When } from "@cucumber/cucumber";
import { readJsonPointer } from "@fundusstack/testing";
import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { createTestClient } from "../../support/createTestClient.ts";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { TestClient } from "../../support/interfaces/TestClient.ts";
import { serviceMailsOf } from "../../support/mail/serviceMailsOf.ts";
import { mailAddressOf } from "../../support/mailAddressOf.ts";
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

/** Asks for a code in the browser in use; at the operator address without a tenant. */
async function askForCode(world: PlatformWorld, alias: string, tenant?: string): Promise<number> {
  const principalType = tenant === undefined ? "operator" : "user";
  world.pendingRequest = {
    // A replica of the scenario has the operator address of the shared service, with its port.
    headers: tenant === undefined ? { host: `${testBaseHost}:${world.environment.service.port}` } : {},
    body: JSON.stringify({
      data: { type: "sign-ins", attributes: { email: emailOf(world, alias), principalType } },
    }),
  };
  const { response } = await sendScenarioRequest(world, {
    method: "POST",
    path: "/api/platform/v1/auth/sign-ins",
    ...(tenant === undefined ? {} : { tenant }),
  });
  if (response.status === 201) world.values.set("signIn", String(readJsonPointer(response.json, "/data/id")));
  return response.status;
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
    this.pendingRequest = {
      headers: {},
      body: JSON.stringify({ data: { type: "sign-in-codes", attributes: { code } } }),
    };
    await sendScenarioRequest(this, {
      method: "POST",
      path: "/api/platform/v1/auth/sign-ins/{signIn}/verify-email-code",
      tenant,
    });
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
      const to = emailOf(this, alias);
      const mails = serviceMailsOf(this).filter(
        ({ mail }) => mail.kind === "sign-in-code" && mail.recipient.address === to,
      );
      strictEqual(new Set(mails.map(({ mail }) => mail.id)).size, Number(count), `Codes to ${alias}`);
    }
  },
);

Then("the response asks to wait at least {int} seconds", function (this: PlatformWorld, seconds: number) {
  const waits = Number(this.exchanges.at(-1)?.response.headers["retry-after"]);
  ok(waits >= seconds, `Retry-After is ${waits}.`);
});
