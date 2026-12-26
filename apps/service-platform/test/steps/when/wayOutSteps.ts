/**
 * @file Steps that call a URL through the way out, as a service does, and
 * that try to use it from outside.
 */
import { When } from "@cucumber/cucumber";
import { interpolate } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import { request } from "node:http";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { callThroughWayOut } from "../../support/wayOut/callThroughWayOut.ts";

When(
  "the service calls {word} {string} through the way out",
  async function (this: PlatformWorld, method: string, url: string) {
    await callAndRecord(this, { method, url, shouldRefusePrivateNetworks: false });
  },
);

When(
  "the service calls {word} {string} through the way out, refusing private networks",
  async function (this: PlatformWorld, method: string, url: string) {
    await callAndRecord(this, { method, url, shouldRefusePrivateNetworks: true });
  },
);

When(
  "the service calls {word} {string} through the way out for the customer service {string}",
  async function (this: PlatformWorld, method: string, url: string, customerService: string) {
    await callAndRecord(this, { method, url, shouldRefusePrivateNetworks: false, customerService });
  },
);

/** Calls a URL through the way out with the pending request and records the exchange. */
async function callAndRecord(
  world: PlatformWorld,
  input: {
    readonly method: string;
    readonly url: string;
    readonly shouldRefusePrivateNetworks: boolean;
    readonly customerService?: string;
  },
): Promise<void> {
  const { method } = input;
  const headers = Object.fromEntries(
    Object.entries(world.pendingRequest.headers).map(([name, value]) => [
      name,
      interpolate(value, world.values),
    ]),
  );
  const { body } = world.pendingRequest;
  const path = interpolate(input.url, world.values);
  const { raw } = await callThroughWayOut(world, path, {
    method,
    headers,
    shouldRefusePrivateNetworks: input.shouldRefusePrivateNetworks,
    ...(input.customerService === undefined ? {} : { customerService: input.customerService }),
    ...(body === undefined ? {} : { body: interpolate(body, world.values) }),
  });
  ok(raw, "The way out gave no answer.");
  const text = await raw.text();
  world.exchanges.push({
    request: { method, host: "way-out", path, headers },
    response: {
      status: raw.status,
      headers: Object.fromEntries(raw.headers),
      cookies: [],
      text,
      ...(/json/u.test(raw.headers.get("content-type") ?? "") ? { json: JSON.parse(text) as unknown } : {}),
    },
  });
  world.pendingRequest = { headers: {} };
}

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
