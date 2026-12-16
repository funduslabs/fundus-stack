/**
 * @file Steps that call a URL through the way out, as a service does, and
 * that try to use it from outside.
 */
import { When } from "@cucumber/cucumber";
import { interpolate } from "@fundusstack/testing";
import { ok } from "node:assert/strict";
import { request } from "node:http";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { callThroughWayOut } from "../../support/wayOut/callThroughWayOut.ts";

When(
  "the service calls {word} {string} through the way out",
  async function (this: PlatformWorld, method: string, url: string) {
    const headers = Object.fromEntries(
      Object.entries(this.pendingRequest.headers).map(([name, value]) => [
        name,
        interpolate(value, this.values),
      ]),
    );
    const { body } = this.pendingRequest;
    const path = interpolate(url, this.values);
    const { raw } = await callThroughWayOut(this, path, {
      method,
      headers,
      ...(body === undefined ? {} : { body: interpolate(body, this.values) }),
    });
    ok(raw, "The way out gave no answer.");
    const text = await raw.text();
    this.exchanges.push({
      request: { method, host: "way-out", path, headers },
      response: {
        status: raw.status,
        headers: Object.fromEntries(raw.headers),
        cookies: [],
        text,
        ...(/json/u.test(raw.headers.get("content-type") ?? "") ? { json: JSON.parse(text) as unknown } : {}),
      },
    });
    this.pendingRequest = { headers: {} };
  },
);

/** Sends one request to the public port and waits for the status of its answer. */
function sendToPublicPort(
  world: PlatformWorld,
  input: { readonly path: string; readonly headers: Readonly<Record<string, string>> },
): Promise<number> {
  return new Promise((resolve, reject) => {
    const outgoing = request(
      { host: "127.0.0.1", port: world.environment.service.port, ...input, agent: false },
      (response) => {
        response.resume();
        response.once("end", () => resolve(response.statusCode ?? 0));
      },
    );
    outgoing.once("error", reject);
    outgoing.end();
  });
}

When(
  "a client outside sends the requests of the way out for {string} to the public port",
  async function (this: PlatformWorld, url: string) {
    const target = interpolate(url, this.values);
    const headers = {
      "x-fundus-url": target,
      "proxy-authorization": `Bearer ${this.values.get("wayOutToken") ?? ""}`,
    };
    await sendToPublicPort(this, { path: "/", headers });
    // As a forward proxy would be asked: the whole URL in the request line.
    await sendToPublicPort(this, { path: target, headers });
  },
);
