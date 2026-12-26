/**
 * @file `Then` steps on a streamed answer of a product read through the
 * proxy, and on what the stub product saw of it.
 */
import { interpolate, waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import type { ProxiedStream } from "../../support/interfaces/ProxiedStream.ts";
import { countStreamedEvents } from "../../support/proxy/countStreamedEvents.ts";

Then("the stream ended after {int} event(s)", function (this: PlatformWorld, events: number) {
  const stream = requireStream(this);
  ok(stream.complete, "The stream broke off before its end.");
  strictEqual(countStreamedEvents(stream.response?.text ?? ""), events);
});

Then("the stream broke off after {int} event(s)", function (this: PlatformWorld, events: number) {
  const stream = requireStream(this);
  ok(!stream.complete, "The stream ended properly.");
  strictEqual(countStreamedEvents(stream.response?.text ?? ""), events);
});

Then(
  "the stub product saw its answer to {string} closed within {int} ms",
  async function (this: PlatformWorld, path: string, ms: number) {
    const expectedPath = interpolate(path, this.values);
    await waitUntil(() => this.environment.stubProduct.closedEarly().includes(expectedPath) || undefined, {
      timeoutMs: ms,
      description: `the platform to close its request for ${expectedPath}`,
    });
  },
);

/** The stream the last stream step read. */
function requireStream(world: PlatformWorld): ProxiedStream {
  ok(world.lastStream !== undefined, "No stream was read yet.");
  return world.lastStream;
}
