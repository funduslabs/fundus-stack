/**
 * @file `Then` steps on a collection document in the last response: how
 * many resources it lists, which ones, and in which order.
 */
import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { interpolate } from "../../support/http/interpolate.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { listedIdsOf } from "../../support/listedIdsOf.ts";

Then("the response lists {int} resource(s)", function (this: PlatformWorld, count: number) {
  strictEqual(listedIdsOf(this).length, count);
});

Then("the response lists the resource {string}", function (this: PlatformWorld, id: string) {
  const expected = interpolate(id, this.values);
  ok(listedIdsOf(this).includes(expected), `${expected} is not listed.`);
});

Then("the response does not list the resource {string}", function (this: PlatformWorld, id: string) {
  const unexpected = interpolate(id, this.values);
  ok(!listedIdsOf(this).includes(unexpected), `${unexpected} is listed.`);
});

Then("the response lists the resources {string} in this order", function (this: PlatformWorld, ids: string) {
  deepStrictEqual(
    listedIdsOf(this),
    ids.split(",").map((id) => interpolate(id.trim(), this.values)),
  );
});
