/**
 * @file Steps on the address of the stub service: what the service received,
 * requests that must reach nobody, and the access log entry of an answer.
 */
import { deepStrictEqual, strictEqual } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { type DataTable, Then } from "@cucumber/cucumber";
import { formatExchange, requireLastExchange, sendHttpRequest, waitUntil } from "@fundusstack/testing";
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
