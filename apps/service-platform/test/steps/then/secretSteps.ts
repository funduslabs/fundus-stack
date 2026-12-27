/**
 * @file `Then` steps that check that a secret value is nowhere it must not
 * be: in an answer, in an event or in the log of the installation.
 */
import { interpolate, readJsonPointer, requireLastExchange } from "@fundusstack/testing-sdk/steps";
import { match, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Then("the response does not contain {string}", function (this: PlatformWorld, template: string) {
  const text = interpolate(template, this.values);
  ok(!requireLastExchange(this).response.text.includes(text), `The response contains "${text}".`);
});

Then("the response contains {string}", function (this: PlatformWorld, template: string) {
  const text = interpolate(template, this.values);
  ok(requireLastExchange(this).response.text.includes(text), `The response does not contain "${text}".`);
});

Then("the delivery does not contain {string}", function (this: PlatformWorld, template: string) {
  ok(this.lastDelivery, "No webhook delivery was received yet.");
  const text = interpolate(template, this.values);
  ok(!this.lastDelivery.body.includes(text), `The delivery contains "${text}".`);
});

Then(
  "the delivery value {string} matches {string}",
  function (this: PlatformWorld, pointer: string, pattern: string) {
    ok(this.lastDelivery, "No webhook delivery was received yet.");
    match(String(readJsonPointer(JSON.parse(this.lastDelivery.body), pointer)), new RegExp(pattern, "u"));
  },
);

Then("no log of the installation contains {string}", function (this: PlatformWorld, template: string) {
  const text = interpolate(template, this.values);
  for (const { logFile } of [this.environment.service, this.environment.platform]) {
    ok(!readFileSync(logFile, "utf8").includes(text), `${logFile} contains "${text}".`);
  }
});

Then("I remember the value {string} as {string}", function (this: PlatformWorld, name: string, as: string) {
  this.values.set(as, interpolate(`{${name}}`, this.values));
});
