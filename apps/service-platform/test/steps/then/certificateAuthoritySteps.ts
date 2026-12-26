/**
 * @file Steps for the certificate of a tenant's authority as the API shows
 * it: never with a private key.
 */
import { Then } from "@cucumber/cucumber";
import { requireLastExchange } from "@fundusstack/testing-sdk/steps";
import { ok } from "node:assert/strict";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Then("the response contains no private key", function (this: PlatformWorld) {
  const { response } = requireLastExchange(this);
  ok(!/PRIVATE KEY/u.test(`${JSON.stringify(response.headers)}${response.text}`), "The answer holds a key.");
});
