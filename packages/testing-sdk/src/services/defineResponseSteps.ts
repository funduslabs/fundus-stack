import { match, notStrictEqual, ok, partialDeepStrictEqual, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { documentedSchemaOf } from "./documentedSchemaOf.ts";
import { formatExchange } from "./formatExchange.ts";
import { interpolate } from "./interpolate.ts";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { readJsonPointer } from "./readJsonPointer.ts";
import { requireLastExchange } from "./requireLastExchange.ts";
import { takeBackgroundRequest } from "./takeBackgroundRequest.ts";
import { defineCollectionSteps } from "./defineCollectionSteps.ts";
import { defineCookieSteps } from "./defineCookieSteps.ts";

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
  defineStatusAndBodySteps();
  defineSchemaSteps();
  defineCookieSteps();
  defineValueSteps();
  defineCollectionSteps();
  defineRememberSteps();
}

/** The steps on the status, the headers, the content type and the body of the last response. */
function defineStatusAndBodySteps(): void {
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
}

/** The steps on a JSON value, the documented schema and the answer to a request started in the background. */
function defineSchemaSteps(): void {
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
      const exchange = await takeBackgroundRequest(this);
      strictEqual(exchange.response.status, status, formatExchange(exchange));
    },
  );
}

/** The steps on whether the last response has a value at a JSON pointer and what it matches. */
function defineValueSteps(): void {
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
}

/** The steps that remember values of the last response and compare remembered values. */
function defineRememberSteps(): void {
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
