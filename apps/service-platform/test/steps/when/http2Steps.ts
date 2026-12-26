/**
 * @file Steps of a service that calls the internal address over HTTP/2: a
 * request that never arrives completely, and an event stream.
 */
import { After, Then, When } from "@cucumber/cucumber";
import { ok, strictEqual } from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { readJsonPointer } from "@fundusstack/testing-sdk/steps";
import { openHttp2Request } from "../../support/http/openHttp2Request.ts";
import type { Http2Request } from "../../support/interfaces/Http2Request.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The requests of a scenario, by what they are. */
const requests = new WeakMap<PlatformWorld, { stream?: Http2Request; held?: Http2Request }>();

/** The requests of the scenario. */
function requestsOf(world: PlatformWorld): { stream?: Http2Request; held?: Http2Request } {
  const known = requests.get(world) ?? {};
  requests.set(world, known);
  return known;
}

When(
  "a service opens the event stream over HTTP\\/2 at the internal address",
  async function (this: PlatformWorld) {
    const { headers } = this.pendingRequest;
    this.pendingRequest = { headers: {} };
    const stream = openHttp2Request(this, {
      method: "GET",
      path: "/api/platform/v1/events",
      headers: { ...headers, accept: "text/event-stream" },
    });
    requestsOf(this).stream = stream;
    strictEqual(await stream.status, 200);
  },
);

When(
  "a service sends {word} {string} over HTTP\\/2 to the internal address without its end",
  function (this: PlatformWorld, method: string, path: string) {
    const { headers, body } = this.pendingRequest;
    this.pendingRequest = { headers: {} };
    ok(body !== undefined, "Only a request with a body can hold back its end.");
    requestsOf(this).held = openHttp2Request(this, {
      method,
      path,
      headers: { "content-type": "application/vnd.api+json", ...headers },
      body,
    });
  },
);

Then(
  "the platform answers that request {int} {string} and closes its stream",
  async function (this: PlatformWorld, status: number, code: string) {
    const { held } = requestsOf(this);
    ok(held !== undefined, "The scenario sent no request over HTTP/2.");
    strictEqual(await held.status, status);
    strictEqual(readJsonPointer(JSON.parse(await held.closed), "/errors/0/code"), code);
  },
);

Then(
  "the event stream over HTTP\\/2 is still open after {int} seconds",
  async function (this: PlatformWorld, seconds: number) {
    await delay(seconds * 1000);
    ok(requestsOf(this).stream?.isOpen() === true, "The event stream was cut off.");
  },
);

After(function (this: PlatformWorld) {
  const { stream, held } = requestsOf(this);
  stream?.close();
  held?.close();
});
