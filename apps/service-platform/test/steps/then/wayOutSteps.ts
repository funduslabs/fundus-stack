/**
 * @file Steps for what the way out refused, streamed and logged, and what the
 * customer's server received.
 */
import { Then } from "@cucumber/cucumber";
import type { DataTable } from "@cucumber/cucumber";
import { interpolate, waitUntil } from "@fundusstack/testing-sdk/steps";
import { deepEqual, equal, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { requireTenant } from "../../support/requireTenant.ts";
import { callThroughWayOut } from "../../support/wayOut/callThroughWayOut.ts";

Then("the way out refuses each of these URLs:", async function (this: PlatformWorld, table: DataTable) {
  const answered: string[] = [];
  const urls = table.raw().map(([url = ""]) => interpolate(url, this.values));
  for (const url of urls) {
    const { result } = await callThroughWayOut(this, url);
    answered.push(`${url} ${result.isOk ? result.value.status : result.error.code}`);
  }
  deepEqual(
    answered,
    urls.map((url) => `${url} outbound_address_forbidden`),
  );
});

Then("the customer's server received no request", async function (this: PlatformWorld) {
  ok(this.targetServer, "The scenario has no server of a customer.");
  deepEqual(await this.targetServer.requests(), []);
});

Then("the customer's server received {int} request(s)", async function (this: PlatformWorld, count: number) {
  equal((await this.targetServer?.requests())?.length, count);
});

Then("the customer's server received no header {string}", async function (this: PlatformWorld, name: string) {
  const [first] = (await this.targetServer?.requests()) ?? [];
  ok(first, "The customer's server received no request.");
  equal(first.headers[name], undefined);
});

Then(
  "the customer's server received the client certificate of {string}",
  async function (this: PlatformWorld, tenant: string) {
    const [first] = (await this.targetServer?.requests()) ?? [];
    equal(first?.clientName, `tenant ${requireTenant(this, tenant).id}`);
  },
);

Then(
  "the customer's server receives a signed delivery at {string}",
  async function (this: PlatformWorld, path: string) {
    const delivery = await waitUntil(
      async () => (await this.targetServer?.requests())?.find((request) => request.path === path),
      { timeoutMs: 15_000, description: `a delivery at ${path}` },
    );
    ok(delivery.headers["webhook-signature"], "The delivery has no signature.");
  },
);

Then(
  "a body streamed to {string} through the way out comes back chunk by chunk",
  async function (this: PlatformWorld, url: string) {
    let feed: ReadableStreamDefaultController<Uint8Array> | undefined;
    const body = new ReadableStream<Uint8Array>({
      start: (controller) => {
        feed = controller;
      },
    });
    feed?.enqueue(new TextEncoder().encode("first"));
    const { result } = await callThroughWayOut(this, interpolate(url, this.values), { method: "POST", body });
    ok(result.isOk, "The way out gave no answer.");
    const reader = result.value.body?.getReader();
    ok(reader, "The answer has no body.");
    const decoder = new TextDecoder();
    const read = async (expected: string) => {
      let text = "";
      while (text.length < expected.length) {
        const { done, value } = await reader.read();
        ok(!done, `The answer ended after "${text}".`);
        text += decoder.decode(value);
      }
      equal(text, expected);
    };
    // The answer arrives while the body of the request is still being sent.
    await read("first");
    feed?.enqueue(new TextEncoder().encode("second"));
    await read("second");
    feed?.close();
    equal((await reader.read()).done, true);
  },
);

Then(
  "the access log of the way out names the host {string} and never {string}",
  async function (this: PlatformWorld, host: string, secret: string) {
    const expected = interpolate(host, this.values);
    const log = await waitUntil(
      async () => {
        const text = readFileSync(this.environment.service.logFile, "utf8");
        return text.includes(`"host":"${expected}"`) ? text : undefined;
      },
      { timeoutMs: 10_000, description: `the access log entry for ${expected}` },
    );
    ok(
      !log.includes(interpolate(secret, this.values)),
      "The log of the gateway holds the path or the query.",
    );
  },
);
