/**
 * @file `Then` steps on the last response: status, headers, content type,
 * body, cookies and the documented schema of the operation, and the answer
 * to a request started in the background.
 */
import { match, partialDeepStrictEqual, strictEqual, ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { formatExchange } from "../../support/formatExchange.ts";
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
  const result = documented.schema.safeParse(response.json === undefined ? response.text : response.json);
  ok(result.success, `The body does not match the documented schema: ${result.error?.message}`);
});

Then(
  "the request I started answers {int}",
  { timeout: 30_000 },
  async function (this: PlatformWorld, status: number) {
    const started = this.backgroundRequests.shift();
    ok(started, "No request was started.");
    const exchange = await started;
    strictEqual(exchange.response.status, status, formatExchange(exchange));
  },
);

Then(
  "the response sets the cookie {string} with {string}",
  function (this: PlatformWorld, name: string, attributes: string) {
    const cookie = setCookieOf(this, name);
    for (const attribute of attributes.split(";").map((part) => part.trim())) {
      ok(
        cookie
          .split(";")
          .map((part) => part.trim())
          .includes(attribute),
        `${cookie} lacks ${attribute}.`,
      );
    }
  },
);

Then("the response clears the cookie {string}", function (this: PlatformWorld, name: string) {
  const cookie = setCookieOf(this, name);
  ok(cookie.startsWith(`${name}=;`) && cookie.includes("Max-Age=0"), `${cookie} does not clear ${name}.`);
});

Then("the response sets no cookie {string}", function (this: PlatformWorld, name: string) {
  const cookies = requireLastExchange(this).response.cookies;
  ok(!cookies.some((cookie) => cookie.startsWith(`${name}=`)), `The response sets ${name}.`);
});

/** The `Set-Cookie` of the last response for a cookie name. */
function setCookieOf(world: PlatformWorld, name: string): string {
  const cookie = requireLastExchange(world).response.cookies.find((value) => value.startsWith(`${name}=`));
  ok(cookie, `The response sets no cookie ${name}.`);
  return cookie;
}

Then("the response has the value {string}", function (this: PlatformWorld, pointer: string) {
  const value = readJsonPointer(requireLastExchange(this).response.json, pointer);
  ok(value !== undefined && value !== null, `The response has no value at ${pointer}.`);
});

Then("the response has no value {string}", function (this: PlatformWorld, pointer: string) {
  const value = readJsonPointer(requireLastExchange(this).response.json, pointer);
  strictEqual(value, undefined, `The response has a value at ${pointer}.`);
});

Then(
  "the response value {string} matches {string}",
  function (this: PlatformWorld, pointer: string, pattern: string) {
    const value = readJsonPointer(requireLastExchange(this).response.json, pointer);
    match(String(value), new RegExp(interpolate(pattern, this.values), "u"));
  },
);
