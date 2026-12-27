/**
 * @file `Then` steps on the proxy's answer: the generic ones of
 * `@fundusstack/testing-sdk` and its JSON:API error documents.
 */
import { Then } from "@cucumber/cucumber";
import { defineResponseSteps, readJsonPointer, requireLastExchange } from "@fundusstack/testing-sdk/steps";
import { ok, strictEqual } from "node:assert/strict";
import type { ProxyWorld } from "../support/interfaces/ProxyWorld.ts";

defineResponseSteps();

Then("the response has no header {string}", function (this: ProxyWorld, name: string) {
  strictEqual(requireLastExchange(this).response.headers[name], undefined);
});

Then("the response is the error {string}", function (this: ProxyWorld, code: string) {
  const { response } = requireLastExchange(this);
  strictEqual(response.headers["content-type"]?.split(";")[0], "application/vnd.api+json");
  strictEqual(readJsonPointer(response.json, "/errors/0/code"), code, response.text);
  strictEqual(readJsonPointer(response.json, "/errors/0/status"), String(response.status));
  ok(readJsonPointer(response.json, "/errors/0/meta/traceId"), "The error has no meta.traceId.");
});
