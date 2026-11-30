/**
 * @file Steps that remember values of a response (ids, tokens, secrets) for
 * later steps, which use them as `{name}`.
 */
import { notStrictEqual, ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { readJsonPointer } from "../../support/readJsonPointer.ts";
import { requireLastExchange } from "../../support/requireLastExchange.ts";

Then(
  "I remember the response value {string} as {string}",
  function (this: PlatformWorld, pointer: string, name: string) {
    const value = readJsonPointer(requireLastExchange(this).response.json, pointer);
    ok(typeof value === "string" || typeof value === "number", `The response has no string at ${pointer}.`);
    this.values.set(name, String(value));
  },
);

Then(
  "I remember the response header {string} as {string}",
  function (this: PlatformWorld, header: string, name: string) {
    const value = requireLastExchange(this).response.headers[header.toLowerCase()];
    ok(value, `The response has no ${header} header.`);
    this.values.set(name, value);
  },
);

Then(
  "the value {string} differs from the value {string}",
  function (this: PlatformWorld, name: string, other: string) {
    notStrictEqual(this.values.get(name), this.values.get(other));
  },
);
