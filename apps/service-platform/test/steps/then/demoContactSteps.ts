/**
 * @file `Then` step on the metric of the clicks on "Talk to us": its series
 * name the features and nothing about a demo or a person.
 */
import { type DataTable, Then } from "@cucumber/cucumber";
import { deepEqual, ok } from "node:assert/strict";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

Then(
  "the metric {string} of the installation has no other label than {string}, one series for each of these features:",
  async function (this: PlatformWorld, name: string, label: string, table: DataTable) {
    const url = this.replicaMetricsUrls.at(-1);
    ok(url !== undefined, "The scenario started no platform with a Prometheus endpoint.");
    const text = await (await fetch(url, { headers: { connection: "close" } })).text();
    const series = text
      .split("\n")
      .filter((line) => line.startsWith(`${name}{`))
      .map((line) => line.slice(name.length, line.lastIndexOf(" ")));
    const expected = table.raw().map(([feature = ""]) => `{${label}="${feature}"}`);
    deepEqual(series.toSorted(), expected.toSorted());
  },
);
