/**
 * @file `Then` steps for the gateway's credential exchange: no answer to a
 * client carries a JWT.
 */
import { ok } from "node:assert";
import { Then } from "@cucumber/cucumber";
import { requireLastExchange } from "@fundusstack/testing-sdk/steps";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** A compact JWT anywhere in a text. */
const JWT = /eyJ[\w-]+\.[\w-]+\.[\w-]+/u;

Then("the answer contains no JWT", function (this: PlatformWorld) {
  const { response } = requireLastExchange(this);
  ok(!JWT.test(`${JSON.stringify(response.headers)}${response.text}`), "The answer contains a JWT.");
});
