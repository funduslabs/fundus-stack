/**
 * @file `Then` steps on the gateway's answer: the generic ones of
 * `@fundusstack/testing-sdk` and its JSON:API error documents.
 */
import { Then } from "@cucumber/cucumber";
import { defineResponseSteps, readJsonPointer, requireLastExchange } from "@fundusstack/testing-sdk/steps";
import { ok, strictEqual } from "node:assert/strict";
import type { GatewayWorld } from "../support/interfaces/GatewayWorld.ts";

defineResponseSteps();

Then("the response has no header {string}", function (this: GatewayWorld, name: string) {
  strictEqual(requireLastExchange(this).response.headers[name], undefined);
});

Then("the response is the error {string}", function (this: GatewayWorld, code: string) {
  const { response } = requireLastExchange(this);
  strictEqual(response.headers["content-type"]?.split(";")[0], "application/vnd.api+json");
  strictEqual(readJsonPointer(response.json, "/errors/0/code"), code, response.text);
  strictEqual(readJsonPointer(response.json, "/errors/0/status"), String(response.status));
  ok(readJsonPointer(response.json, "/errors/0/meta/traceId"), "The error has no meta.traceId.");
});
