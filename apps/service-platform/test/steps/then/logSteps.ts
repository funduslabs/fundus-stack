/**
 * @file `Then` steps that read the log entries of the gateway and of the
 * replica the scenario started.
 */
import { interpolate, waitUntil } from "@fundusstack/testing";
import { deepStrictEqual, match, ok, strictEqual } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { readLogEntries } from "../../support/readLogEntries.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** The log file of the gateway or of the replica the scenario started. */
function logFileOf(world: PlatformWorld, service: string): string {
  if (service === "gateway") return world.environment.service.logFile;
  const replica = world.replicas.at(-1);
  ok(replica !== undefined, "The scenario started no replica.");
  return replica.logFile;
}

Then(
  "the {word} logs {string} once at the level {string} with the caller {string} of the organization {string}",
  async function (
    this: PlatformWorld,
    service: string,
    msg: string,
    level: string,
    alias: string,
    organization: string,
  ) {
    const sub = this.values.get(`${alias}.id`);
    ok(sub !== undefined, `The scenario has no id of "${alias}".`);
    const logFile = logFileOf(this, service);
    const entries = await waitUntil(
      async () => {
        const found = readLogEntries(logFile).filter((entry) => entry["msg"] === msg && entry["sub"] === sub);
        return found.length > 0 ? found : undefined;
      },
      { timeoutMs: 5_000, description: `the ${service} to log "${msg}" for ${alias}` },
    );
    strictEqual(entries.length, 1);
    const [entry] = entries;
    ok(entry !== undefined);
    strictEqual(entry["level"], level);
    strictEqual(entry["tenantId"], requireTenant(this, organization).id);
    strictEqual(entry["service.name"], service === "gateway" ? "service-gateway" : "service-platform");
    match(String(entry["service.version"]), /^\d+\.\d+\.\d+/u);
    match(String(entry["time"]), /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/u);
    match(String(entry["traceId"]), /^[0-9a-f]{32}$/u);
    match(String(entry["spanId"]), /^[0-9a-f]{16}$/u);
    const error = entry["error"] as Readonly<Record<string, unknown>>;
    ok(typeof error["name"] === "string", "The entry names no error.");
    deepStrictEqual(
      Object.keys(error).filter((key) => !["name", "code", "stack", "cause"].includes(key)),
      [],
    );
  },
);

Then("the log of the replica does not contain {string}", function (this: PlatformWorld, template: string) {
  const text = interpolate(template, this.values);
  ok(!readFileSync(logFileOf(this, "replica"), "utf8").includes(text), `The log contains "${text}".`);
});
