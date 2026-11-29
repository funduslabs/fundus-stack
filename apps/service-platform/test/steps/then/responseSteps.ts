/**
 * @file `Then` steps on the last response: status, headers, content type,
 * body and the documented schema of the operation.
 */
import { partialDeepStrictEqual, strictEqual, ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { interpolate } from "../../support/http/interpolate.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { readJsonPointer } from "../../support/readJsonPointer.ts";
import { requireLastExchange } from "../../support/requireLastExchange.ts";

Then("the response status is {int}", function (this: PlatformWorld, status: number) {
  const { response } = requireLastExchange(this);
  strictEqual(response.status, status, `Expected ${status}, got ${response.status}: ${response.text}`);
});

Then("the response header {string} is {string}", function (this: PlatformWorld, name: string, value: string) {
  strictEqual(
    requireLastExchange(this).response.headers[name.toLowerCase()],
    interpolate(value, this.values),
  );
});

Then("the response has the header {string}", function (this: PlatformWorld, name: string) {
  ok(requireLastExchange(this).response.headers[name.toLowerCase()], `The response has no ${name} header.`);
});

Then("the response content type is {string}", function (this: PlatformWorld, mediaType: string) {
  const contentType = requireLastExchange(this).response.headers["content-type"] ?? "";
  strictEqual(contentType.split(";")[0]?.trim(), mediaType);
});

Then("the response has no body", function (this: PlatformWorld) {
  strictEqual(requireLastExchange(this).response.text, "");
});

Then("the response body contains:", function (this: PlatformWorld, expected: string) {
  const { response } = requireLastExchange(this);
  ok(response.json !== undefined, `The response is not JSON: ${response.text}`);
  partialDeepStrictEqual(response.json, JSON.parse(interpolate(expected, this.values)));
});

Then(
  "the response value {string} is {string}",
  function (this: PlatformWorld, pointer: string, expected: string) {
    const value = readJsonPointer(requireLastExchange(this).response.json, pointer);
    strictEqual(
      typeof value === "string" ? value : JSON.stringify(value),
      interpolate(expected, this.values),
    );
  },
);

Then("the response matches the documented schema", function (this: PlatformWorld) {
  const { operation, response } = requireLastExchange(this);
  ok(operation, "The request matched no operation of the API document.");
  const documented = operation.responses[String(response.status)];
  ok(documented, `${operation.operationId} does not document the status ${response.status}.`);
  if (documented.schema === undefined) {
    strictEqual(response.text, "", `${operation.operationId} ${response.status} has no documented body.`);
    return;
  }
  const result = documented.schema.safeParse(response.json);
  ok(result.success, `The body does not match the documented schema: ${result.error?.message}`);
});
