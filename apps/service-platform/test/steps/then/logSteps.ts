/**
 * @file `Then` steps that read the log entries of the gateway and of the
 * replica the scenario started.
 */
import { interpolate, requireLastExchange, waitUntil } from "@fundusstack/testing-sdk/steps";
import { deepStrictEqual, match, ok, strictEqual } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { readLogEntries } from "../../support/readLogEntries.ts";
import { requireTenant } from "../../support/requireTenant.ts";

/** The fields an entry of the access log may hold: no caller, client address, query or user agent. */
const ACCESS_LOG_FIELDS: ReadonlySet<string> = new Set([
  "time",
  "level",
  "msg",
  "service.name",
  "service.version",
  "traceId",
  "spanId",
  "method",
  "path",
  "status",
  "durationMs",
  "tenantId",
]);

/** The access log entry the scenario found last. */
function requireAccessLogEntry(world: PlatformWorld): Readonly<Record<string, unknown>> {
  const entry = world.values.get("accessLogEntry");
  ok(entry !== undefined, "The scenario found no access log entry.");
  return JSON.parse(entry) as Readonly<Record<string, unknown>>;
}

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

Then(
  "the replica logs {string} at the level {string}",
  async function (this: PlatformWorld, msg: string, level: string) {
    const logFile = logFileOf(this, "replica");
    const entry = await waitUntil(
      () => readLogEntries(logFile).find((candidate) => candidate["msg"] === msg),
      { timeoutMs: 5_000, description: `the replica to log "${msg}"` },
    );
    strictEqual(entry["level"], level);
  },
);

Then("the replica does not log {string}", function (this: PlatformWorld, msg: string) {
  ok(
    !readLogEntries(logFileOf(this, "replica")).some((entry) => entry["msg"] === msg),
    `It logged "${msg}".`,
  );
});

Then("the log of the replica does not contain {string}", function (this: PlatformWorld, template: string) {
  const text = interpolate(template, this.values);
  ok(!readFileSync(logFileOf(this, "replica"), "utf8").includes(text), `The log contains "${text}".`);
});

Then(
  "the installation logs the request once, with the path {string}",
  async function (this: PlatformWorld, path: string) {
    const traceId = (requireLastExchange(this).response.headers["traceresponse"] ?? "").split("-")[1];
    ok(traceId !== undefined && traceId !== "", "The response has no traceresponse.");
    const logFiles = [this.environment.service.logFile, this.environment.platform.logFile];
    const entriesOfRequest = (): Readonly<Record<string, unknown>>[] =>
      logFiles
        .flatMap((logFile) => readLogEntries(logFile))
        .filter((entry) => entry["msg"] === "request" && entry["traceId"] === traceId);
    const [entry] = await waitUntil(
      () => {
        const found = entriesOfRequest();
        return found.length > 0 ? found : undefined;
      },
      { timeoutMs: 5_000, description: `the access log entry of the trace ${traceId}` },
    );
    ok(entry !== undefined);
    strictEqual(entriesOfRequest().length, 1, "Another entry logs the request.");
    strictEqual(entry["service.name"], "service-gateway");
    strictEqual(entry["method"], requireLastExchange(this).request.method);
    strictEqual(entry["path"], path);
    ok(typeof entry["durationMs"] === "number", "The entry has no duration.");
    deepStrictEqual(
      Object.keys(entry).filter((key) => !ACCESS_LOG_FIELDS.has(key)),
      [],
    );
    this.values.set("accessLogEntry", JSON.stringify(entry));
  },
);

Then(
  "the access log entry has the status {int} and the tenant of the organization {string}",
  function (this: PlatformWorld, status: number, organization: string) {
    const entry = requireAccessLogEntry(this);
    strictEqual(entry["status"], status);
    strictEqual(entry["tenantId"], requireTenant(this, organization).id);
  },
);

Then(
  "the access log entry holds neither {string} nor {string}",
  function (this: PlatformWorld, first: string, second: string) {
    const text = JSON.stringify(requireAccessLogEntry(this));
    for (const value of [first, second]) {
      const expected = interpolate(value, this.values);
      ok(!text.includes(expected), `The access log entry holds "${expected}".`);
    }
  },
);

Then("every line of the stopped replica's output is a log entry", function (this: PlatformWorld) {
  const logFile = this.values.get("stoppedReplicaLog");
  ok(logFile !== undefined, "No replica of the scenario stopped.");
  const lines = readFileSync(logFile, "utf8")
    .split("\n")
    .filter((line) => line !== "");
  ok(lines.length > 0, "The replica wrote nothing.");
  for (const line of lines) {
    // A line of the HTTP server or of a crash handler is no JSON, or runs into the entry after it.
    ok(line.startsWith("{") && line.endsWith("}"), `Not a log entry: ${line.slice(0, 200)}`);
    JSON.parse(line);
  }
});

Then(
  "the stopped replica logged {string} and then {string}, both at the level {string}",
  function (this: PlatformWorld, first: string, second: string, level: string) {
    const logFile = this.values.get("stoppedReplicaLog");
    ok(logFile !== undefined, "No replica of the scenario stopped.");
    const entries = readLogEntries(logFile);
    const firstAt = entries.findIndex((entry) => entry["msg"] === first);
    const secondAt = entries.findIndex((entry) => entry["msg"] === second);
    ok(firstAt !== -1, `The replica did not log "${first}".`);
    ok(secondAt > firstAt, `The replica did not log "${second}" after "${first}".`);
    strictEqual(entries[firstAt]?.["level"], level);
    strictEqual(entries[secondAt]?.["level"], level);
  },
);
