import {
  deepStrictEqual,
  match,
  notStrictEqual,
  ok,
  partialDeepStrictEqual,
  strictEqual,
} from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { documentedSchemaOf } from "./documentedSchemaOf.ts";
import { formatExchange } from "./formatExchange.ts";
import { interpolate } from "./interpolate.ts";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { listedIdsOf } from "./listedIdsOf.ts";
import { readJsonPointer } from "./readJsonPointer.ts";
import { requireLastExchange } from "./requireLastExchange.ts";

/**
 * Registers the generic `Then` steps on the last response of a scenario:
 * status, headers, content type, body, cookies, JSON values, the
 * documented schema of the operation, the answer to a request started in
 * the background, collection documents (how many resources, which ones, in
 * which order), and remembering values of a response as `{name}` for later
 * steps. Call it once from a step file of the service; the world must
 * extend `ExchangeWorld`.
 */
export function defineResponseSteps(): void {
  Then("the response status is {int}", function (this: IExchangeWorld, status: number) {
    const { response } = requireLastExchange(this);
    strictEqual(response.status, status, `Expected ${status}, got ${response.status}: ${response.text}`);
  });

  Then(
    "the response header {string} is {string}",
    function (this: IExchangeWorld, name: string, value: string) {
      strictEqual(
        requireLastExchange(this).response.headers[name.toLowerCase()],
        interpolate(value, this.values),
      );
    },
  );

  Then("the response has the header {string}", function (this: IExchangeWorld, name: string) {
    ok(requireLastExchange(this).response.headers[name.toLowerCase()], `The response has no ${name} header.`);
  });

  Then("the response content type is {string}", function (this: IExchangeWorld, mediaType: string) {
    const contentType = requireLastExchange(this).response.headers["content-type"] ?? "";
    strictEqual(contentType.split(";")[0]?.trim(), mediaType);
  });

  Then("the response has no body", function (this: IExchangeWorld) {
    strictEqual(requireLastExchange(this).response.text, "");
  });

  Then("the response body contains:", function (this: IExchangeWorld, expected: string) {
    const { response } = requireLastExchange(this);
    ok(response.json !== undefined, `The response is not JSON: ${response.text}`);
    partialDeepStrictEqual(response.json, JSON.parse(interpolate(expected, this.values)));
  });

  Then(
    "the response value {string} is {string}",
    function (this: IExchangeWorld, pointer: string, expected: string) {
      const value = readJsonPointer(requireLastExchange(this).response.json, pointer);
      strictEqual(
        typeof value === "string" ? value : JSON.stringify(value),
        interpolate(expected, this.values),
      );
    },
  );

  Then("the response matches the documented schema", function (this: IExchangeWorld) {
    const { operation, response } = requireLastExchange(this);
    ok(operation, "The request matched no operation of the API document.");
    const documented = operation.responses[String(response.status)];
    ok(documented, `${operation.operationId} does not document the status ${response.status}.`);
    const schema = documentedSchemaOf(documented, response.headers["content-type"]);
    if (schema === undefined) {
      strictEqual(response.text, "", `${operation.operationId} ${response.status} has no documented body.`);
      return;
    }
    const result = schema.safeParse(response.json === undefined ? response.text : response.json);
    ok(result.success, `The body does not match the documented schema: ${result.error?.message}`);
  });

  Then(
    "the request I started answers {int}",
    { timeout: 30_000 },
    async function (this: IExchangeWorld, status: number) {
      const started = this.backgroundRequests.shift();
      ok(started, "No request was started.");
      const exchange = await started;
      strictEqual(exchange.response.status, status, formatExchange(exchange));
    },
  );

  Then(
    "the response sets the cookie {string} with {string}",
    function (this: IExchangeWorld, name: string, attributes: string) {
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

  Then("the response clears the cookie {string}", function (this: IExchangeWorld, name: string) {
    const cookie = setCookieOf(this, name);
    ok(cookie.startsWith(`${name}=;`) && cookie.includes("Max-Age=0"), `${cookie} does not clear ${name}.`);
  });

  Then("the response sets no cookie {string}", function (this: IExchangeWorld, name: string) {
    const cookies = requireLastExchange(this).response.cookies;
    ok(!cookies.some((cookie) => cookie.startsWith(`${name}=`)), `The response sets ${name}.`);
  });

  Then("the response has the value {string}", function (this: IExchangeWorld, pointer: string) {
    const value = readJsonPointer(requireLastExchange(this).response.json, pointer);
    ok(value !== undefined && value !== null, `The response has no value at ${pointer}.`);
  });

  Then("the response has no value {string}", function (this: IExchangeWorld, pointer: string) {
    const value = readJsonPointer(requireLastExchange(this).response.json, pointer);
    strictEqual(value, undefined, `The response has a value at ${pointer}.`);
  });

  Then(
    "the response value {string} matches {string}",
    function (this: IExchangeWorld, pointer: string, pattern: string) {
      const value = readJsonPointer(requireLastExchange(this).response.json, pointer);
      match(String(value), new RegExp(interpolate(pattern, this.values), "u"));
    },
  );

  Then("the response lists {int} resource(s)", function (this: IExchangeWorld, count: number) {
    strictEqual(listedIdsOf(this).length, count);
  });

  Then("the response lists the resource {string}", function (this: IExchangeWorld, id: string) {
    const expected = interpolate(id, this.values);
    ok(listedIdsOf(this).includes(expected), `${expected} is not listed.`);
  });

  Then("the response does not list the resource {string}", function (this: IExchangeWorld, id: string) {
    const unexpected = interpolate(id, this.values);
    ok(!listedIdsOf(this).includes(unexpected), `${unexpected} is listed.`);
  });

  Then(
    "the response lists the resources {string} in this order",
    function (this: IExchangeWorld, ids: string) {
      deepStrictEqual(
        listedIdsOf(this),
        ids.split(",").map((id) => interpolate(id.trim(), this.values)),
      );
    },
  );

  Then(
    "I remember the response value {string} as {string}",
    function (this: IExchangeWorld, pointer: string, name: string) {
      const value = readJsonPointer(requireLastExchange(this).response.json, pointer);
      ok(typeof value === "string" || typeof value === "number", `The response has no string at ${pointer}.`);
      this.values.set(name, String(value));
    },
  );

  Then(
    "I remember the response header {string} as {string}",
    function (this: IExchangeWorld, header: string, name: string) {
      const value = requireLastExchange(this).response.headers[header.toLowerCase()];
      ok(value, `The response has no ${header} header.`);
      this.values.set(name, value);
    },
  );

  Then(
    "the value {string} differs from the value {string}",
    function (this: IExchangeWorld, name: string, other: string) {
      notStrictEqual(this.values.get(name), this.values.get(other));
    },
  );
}

/** The `Set-Cookie` of the last response for a cookie name. */
function setCookieOf(world: IExchangeWorld, name: string): string {
  const cookie = requireLastExchange(world).response.cookies.find((value) => value.startsWith(`${name}=`));
  ok(cookie, `The response sets no cookie ${name}.`);
  return cookie;
}
