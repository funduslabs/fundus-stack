/**
 * @file Steps of the page at the address of an ended demo: a platform of the
 * scenario's own that knows how long the data of an ended demo is kept and
 * where people ask, behind a proxy, and what a page does not say.
 */
import { findFreePort } from "@fundusstack/testing-sdk/environment";
import { interpolate, requireLastExchange } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import { Given, Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { internalTlsOf } from "../../support/service/internalTlsOf.ts";
import { startReplicaBehindProxy } from "../../support/service/startReplicaBehindProxy.ts";

/** One day, in milliseconds. */
const DAY_MS = 86_400_000;

Given(
  "a platform that keeps the data of an ended demo for {string} and names the contact address {string}",
  { timeout: 150_000 },
  async function (this: PlatformWorld, keptAfterEnd: string, contactUrl: string) {
    // Its addresses have a port of their own, which is `{servicePort}` from now on, so operators reach it too.
    const proxyPort = await findFreePort();
    this.values.set("servicePort", String(proxyPort));
    await startReplicaBehindProxy(this, {
      name: `ended-demo-${this.scenarioId}`,
      config: {
        settings: [
          { path: ["platform", "demos"], value: { keptAfterEnd, contactUrl } },
          { path: ["platform", "durations", "deletionPeriod"], value: "1s" },
        ],
      },
      readyTimeoutMs: 120_000,
      proxyPort,
    });
  },
);

Given("the requests of the scenario go to that platform behind its proxy", function (this: PlatformWorld) {
  const platform = this.replicas.at(-1);
  ok(platform !== undefined, "The scenario started no platform.");
  const { proxy } = internalTlsOf(this.environment.runDirectory);
  this.servicePort = platform.port;
  this.serviceTls = { authorityFile: proxy.authorityFile, client: proxy };
});

Given(
  "the requests of the scenario go through the proxy of that platform again",
  function (this: PlatformWorld) {
    const proxy = this.replicas[0];
    ok(proxy !== undefined, "The scenario started no proxy.");
    this.servicePort = proxy.port;
    delete this.serviceTls;
  },
);

Given(
  "I remember the day {int} days after {string} as {string}",
  function (this: PlatformWorld, days: number, time: string, name: string) {
    const startsAt = Date.parse(interpolate(time, this.values));
    this.values.set(name, new Date(startsAt + days * DAY_MS).toISOString().slice(0, 10));
  },
);

Then("the response text contains no {string}", function (this: PlatformWorld, template: string) {
  const { text } = requireLastExchange(this).response;
  const unwanted = interpolate(template, this.values);
  ok(!text.includes(unwanted), `The response contains ${unwanted}: ${text}`);
});
