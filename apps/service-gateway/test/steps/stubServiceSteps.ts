/**
 * @file Steps on the address of the stub service: what the service received,
 * requests that must reach nobody, its changing document, slow and large
 * bodies, and the access log entry of an answer.
 */
import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { request as httpRequest } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { type DataTable, Given, Then, When } from "@cucumber/cucumber";
import {
  formatExchange,
  requireLastExchange,
  sendHttpRequest,
  waitUntil,
} from "@fundusstack/testing-sdk/steps";
import type { GatewayWorld } from "../support/interfaces/GatewayWorld.ts";

/** How long an access log entry may take, in milliseconds; it is written after the answer. */
const LOG_TIMEOUT_MS = 5_000;

Then(
  "the stub service received {word} {string}",
  async function (this: GatewayWorld, method: string, path: string) {
    const { stubPlatform } = this.environment;
    await stubPlatform.settle();
    const requests = stubPlatform.serviceRequests();
    deepStrictEqual([requests.at(-1)?.method, requests.at(-1)?.path], [method, path]);
  },
);

Then("the stub service received the body {string}", async function (this: GatewayWorld, body: string) {
  const { stubPlatform } = this.environment;
  await stubPlatform.settle();
  strictEqual(stubPlatform.serviceRequests().at(-1)?.body, body);
});

/** Compares headers of the last request the stub service received; an empty value stands for none. */
Then("the stub service received these headers:", async function (this: GatewayWorld, table: DataTable) {
  const { stubPlatform } = this.environment;
  await stubPlatform.settle();
  const request = stubPlatform.serviceRequests().at(-1);
  for (const { header = "", value = "" } of table.hashes()) {
    strictEqual(request?.headers[header] ?? "", value, header);
  }
});

/** Compares the names of the headers of the last request the stub service received with the only ones it may have. */
Then(
  "the stub service received no other headers than:",
  async function (this: GatewayWorld, table: DataTable) {
    const { stubPlatform } = this.environment;
    await stubPlatform.settle();
    const allowed = new Set(table.hashes().map(({ header }) => header));
    const names = Object.keys(stubPlatform.serviceRequests().at(-1)?.headers ?? {});
    deepStrictEqual(
      names.filter((name) => !allowed.has(name)),
      [],
    );
  },
);

Then("the stub service received the trace {string}", async function (this: GatewayWorld, traceId: string) {
  const { stubPlatform } = this.environment;
  await stubPlatform.settle();
  strictEqual(stubPlatform.serviceRequests().at(-1)?.headers["traceparent"]?.split("-")[1], traceId);
});

Then("the stub service received {int} request(s)", async function (this: GatewayWorld, count: number) {
  const { stubPlatform } = this.environment;
  await stubPlatform.settle();
  strictEqual(stubPlatform.serviceRequests().length, count);
});

/** Sends one request per row to the host and compares the status; neither the platform nor the service gets one. */
Then(
  "every one of these requests to {string} is answered with {int} and reaches nobody:",
  { timeout: 60_000 },
  async function (this: GatewayWorld, host: string, status: number, table: DataTable) {
    const { gateway, stubPlatform } = this.environment;
    for (const { method = "", path = "" } of table.hashes()) {
      const request = { method, host, path, headers: { ...this.pendingRequest.headers } };
      const response = await sendHttpRequest({ port: gateway.port, ...request });
      this.recordExchange({ request, response });
      strictEqual(response.status, status, formatExchange({ request, response }));
    }
    await stubPlatform.settle();
    deepStrictEqual(stubPlatform.serviceRequests(), []);
    deepStrictEqual(
      stubPlatform.requests().filter((request) => request.headers["x-forwarded-for"] !== undefined),
      [],
    );
    strictEqual(stubPlatform.exchanges().length, 0);
  },
);

/** Sends one request per row in order, each from the client address of its row, and compares the status. */
Then(
  "these requests to {string} are answered:",
  async function (this: GatewayWorld, host: string, table: DataTable) {
    const { gateway } = this.environment;
    for (const { client = "", method = "", path = "", status } of table.hashes()) {
      const request = { method, host, path, headers: { "x-forwarded-for": client } };
      const response = await sendHttpRequest({ port: gateway.port, ...request });
      this.recordExchange({ request, response });
      strictEqual(response.status, Number(status), formatExchange({ request, response }));
    }
  },
);

/** Reads the whole log of the run, so it covers the scenarios before this one too. */
Then("the log of the gateway names none of:", function (this: GatewayWorld, table: DataTable) {
  const log = readFileSync(this.environment.gateway.logFile, "utf8").toLowerCase();
  for (const { text = "" } of table.hashes()) ok(!log.includes(text), `The log names ${text}.`);
});

Then(
  "the access log names the path {string} of the answer",
  async function (this: GatewayWorld, path: string) {
    const { response } = requireLastExchange(this);
    const traceId = response.headers["traceresponse"]?.split("-")[1];
    const entry = await waitUntil(
      () =>
        readFileSync(this.environment.gateway.logFile, "utf8")
          .split("\n")
          .filter((line) => line.startsWith("{"))
          .map((line) => JSON.parse(line) as Readonly<Record<string, unknown>>)
          .find((line) => line["msg"] === "request" && line["traceId"] === traceId),
      { timeoutMs: LOG_TIMEOUT_MS, description: "the access log entry", intervalMs: 50 },
    );
    deepStrictEqual([entry["path"], entry["status"]], [path, response.status]);
  },
);

Given(
  "the document of the service {string} is {word}",
  async function (this: GatewayWorld, slug: string, state: string) {
    strictEqual(slug, "changing", "Only the document of the stub service `changing` changes.");
    await this.environment.stubPlatform.changeDocument(state);
  },
);

When("{int} milliseconds pass", async function (this: GatewayWorld, milliseconds: number) {
  await sleep(milliseconds);
});

/** Repeats a letter as the body of the next request. */
Given("the request body has {int} bytes", function (this: GatewayWorld, bytes: number) {
  this.pendingRequest = { ...this.pendingRequest, body: "x".repeat(bytes) };
});

/** Adds a header of its own to the next request, too long for the lookup if the gateway passed it on. */
Given("the request has a header of {int} bytes", function (this: GatewayWorld, bytes: number) {
  this.pendingRequest = {
    ...this.pendingRequest,
    headers: { ...this.pendingRequest.headers, "x-long": "x".repeat(bytes) },
  };
});

/** Sends the headers and the first byte of a body, and never the rest; compares the status of the answer. */
Then(
  "a POST to {string} at {string} whose body stalls is answered with {int}",
  { timeout: 20_000 },
  async function (this: GatewayWorld, path: string, host: string, expected: number) {
    const status = await new Promise<number | undefined>((resolve, reject) => {
      const outgoing = httpRequest({
        host: "127.0.0.1",
        port: this.environment.gateway.port,
        method: "POST",
        path,
        headers: { host, "content-length": "10" },
      });
      outgoing.once("response", (incoming) => {
        resolve(incoming.statusCode);
        outgoing.destroy();
      });
      outgoing.once("error", reject);
      outgoing.write("x");
    });
    strictEqual(status, expected);
  },
);

Then(
  "GET {string} at {string} is answered with {int} within {int} milliseconds",
  async function (this: GatewayWorld, path: string, host: string, status: number, milliseconds: number) {
    const startedAt = Date.now();
    const { gateway } = this.environment;
    const response = await sendHttpRequest({ port: gateway.port, method: "GET", host, path, headers: {} });
    strictEqual(response.status, status);
    ok(Date.now() - startedAt < milliseconds, `It took ${Date.now() - startedAt} ms.`);
  },
);
