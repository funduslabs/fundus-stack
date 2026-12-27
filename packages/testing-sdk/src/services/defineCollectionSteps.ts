import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import { interpolate } from "./interpolate.ts";
import { listedIdsOf } from "./listedIdsOf.ts";

/**
 * Registers the steps of `defineResponseSteps` on the collection document
 * of the last response: how many resources it lists, which ones, and in
 * which order.
 */
export function defineCollectionSteps(): void {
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
}
