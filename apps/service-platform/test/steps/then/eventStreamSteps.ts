/**
 * @file `Then` steps on open event streams: which events a principal's
 * stream received, their values, and when the service ends it.
 */
import { interpolate, readJsonPointer, waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok, strictEqual } from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { Then } from "@cucumber/cucumber";
import type { EventStream } from "../../support/interfaces/EventStream.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** How long a streamed event may take to arrive. */
const EVENT_TIMEOUT_MS = 10_000;

/** How long a stream is watched for an event that must not come. */
const ABSENCE_WAIT_MS = 1_500;

Then(
  "{string} receives the event {string}",
  async function (this: PlatformWorld, principal: string, eventType: string) {
    const stream = streamOf(this, principal);
    this.lastStreamedEvent = await waitUntil(
      () => stream.events().find((event) => event["type"] === eventType),
      { timeoutMs: EVENT_TIMEOUT_MS, description: `the event ${eventType} on the stream of ${principal}` },
    );
  },
);

Then(
  "{string} receives no event {string}",
  async function (this: PlatformWorld, principal: string, eventType: string) {
    const stream = streamOf(this, principal);
    await sleep(ABSENCE_WAIT_MS);
    const received = stream.events().filter((event) => event["type"] === eventType);
    strictEqual(received.length, 0, `The stream of ${principal} received ${eventType}.`);
  },
);

Then("the event stream of {string} ends", async function (this: PlatformWorld, principal: string) {
  const stream = streamOf(this, principal);
  await waitUntil(() => (stream.ended() ? true : undefined), {
    timeoutMs: EVENT_TIMEOUT_MS,
    description: `the end of the event stream of ${principal}`,
  });
});

Then("the event stream of {string} is open", function (this: PlatformWorld, principal: string) {
  strictEqual(streamOf(this, principal).ended(), false, `The event stream of ${principal} ended.`);
});

Then("the streamed event has no value {string}", function (this: PlatformWorld, pointer: string) {
  ok(this.lastStreamedEvent, "No streamed event was received yet.");
  strictEqual(readJsonPointer(this.lastStreamedEvent, pointer), undefined);
});

Then(
  "the streamed event value {string} is {string}",
  function (this: PlatformWorld, pointer: string, expected: string) {
    ok(this.lastStreamedEvent, "No streamed event was received yet.");
    const value = readJsonPointer(this.lastStreamedEvent, pointer);
    strictEqual(
      typeof value === "string" ? value : JSON.stringify(value),
      interpolate(expected, this.values),
    );
  },
);

/** The open stream of a principal. */
function streamOf(world: PlatformWorld, principal: string): EventStream {
  const stream = world.eventStreams.get(principal);
  ok(stream, `${principal} has no open event stream.`);
  return stream;
}
