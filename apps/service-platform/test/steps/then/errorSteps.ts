/**
 * @file `Then` steps on error responses: JSON:API error documents and the
 * OAuth error format of `/auth/oauth/*`. The authorisation API
 * (`/authz/*`) answers its errors as plain `application/json`.
 */
import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { readJsonPointer } from "../../support/readJsonPointer.ts";
import { requireLastExchange } from "../../support/requireLastExchange.ts";

Then("the response is the error {string}", function (this: PlatformWorld, code: string) {
  const { response } = requireLastExchange(this);
  const expected = requireLastExchange(this).request.path.startsWith("/api/platform/v1/authz/")
    ? "application/json"
    : "application/vnd.api+json";
  strictEqual(response.headers["content-type"]?.split(";")[0], expected);
  strictEqual(readJsonPointer(response.json, "/errors/0/code"), code, response.text);
  strictEqual(readJsonPointer(response.json, "/errors/0/status"), String(response.status));
  ok(readJsonPointer(response.json, "/errors/0/meta/traceId"), "The error has no meta.traceId.");
});

Then("the error source {word} is {string}", function (this: PlatformWorld, member: string, value: string) {
  strictEqual(readJsonPointer(requireLastExchange(this).response.json, `/errors/0/source/${member}`), value);
});

Then("the response is the OAuth error {string}", function (this: PlatformWorld, error: string) {
  const { response } = requireLastExchange(this);
  strictEqual(readJsonPointer(response.json, "/error"), error, response.text);
});
