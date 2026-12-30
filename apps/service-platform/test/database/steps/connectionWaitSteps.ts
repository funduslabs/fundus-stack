/**
 * @file Database test (policy 06 § 6.6) of the pool of the application role:
 * how long a transaction waits for a connection.
 */
import { attempt } from "@fundusstack/platform-sdk/core";
import { setTimeout as sleep } from "node:timers/promises";
import { deepEqual, equal, ok } from "node:assert/strict";
import { After, Given, Then, When } from "@cucumber/cucumber";
import { sql } from "drizzle-orm";
import { useConnectionWaits } from "../../../src/clients/useConnectionWaits.ts";
import type { IPlatformDatabase } from "../../../src/interfaces/IPlatformDatabase.ts";
import { createDatabase } from "../../../src/repositories/createDatabase.ts";
import { requestErrorOf } from "../../../src/services/requestErrorOf.ts";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** The pool of the scenario and what became of its transactions. */
const scenario: {
  pool?: IPlatformDatabase;
  codes: string[];
  nested: string[];
  innerRuns: number;
  countedBefore: number;
} = {
  codes: [],
  nested: [],
  innerRuns: 0,
  countedBefore: 0,
};

/** What became of work with the pool: `committed`, or the code of its error. */
async function codeOf(work: () => Promise<unknown>): Promise<string> {
  const outcome = await attempt(work);
  return outcome.isOk ? "committed" : requestErrorOf(outcome.error).code;
}

/** Whether the driver gave up waiting for a connection. */
function isQueueTimeout(error: unknown): boolean {
  return error instanceof Error && "code" in error && error.code === "QUEUE_TIMEOUT";
}

/** The pool of the scenario, or a failure when it created none. */
function requirePool(): IPlatformDatabase {
  ok(scenario.pool !== undefined, "The scenario created no pool.");
  return scenario.pool;
}

/**
 * Opens every connection of a pool, which else opens them on first use: on a busy machine that can take longer
 * than the wait of the scenario, which is about connections in use. Each is held until all are open.
 */
async function openConnections(pool: IPlatformDatabase, poolSize: number): Promise<void> {
  const held: { release: () => void }[] = [];
  while (held.length < poolSize) {
    const reserved = await attempt(() => pool.$client.reserve());
    if (reserved.isOk) held.push(reserved.value);
    // The connection goes on opening after the wait, so the next try gets it; the step's timeout ends the tries.
    else if (!isQueueTimeout(reserved.error)) throw reserved.error;
  }
  for (const connection of held) connection.release();
}

Given(
  "a pool of {int} connections for which a transaction waits {int} milliseconds",
  async function (this: PlatformWorld, poolSize: number, connectionWait: number) {
    const url = applicationUrl(this);
    const pool = createDatabase({
      url,
      poolSize,
      connectionWait,
      onNested: ({ statement }) => scenario.nested.push(statement),
    });
    scenario.pool = pool;
    await openConnections(pool, poolSize);
    scenario.countedBefore = useConnectionWaits().exceeded();
  },
);

/** A point that `count` pieces of work reach before any of them goes on. */
function meetingOf(count: number): () => Promise<void> {
  let resolve = (): void => {};
  const promise = new Promise<void>((markMet) => {
    resolve = markMet;
  });
  let arrived = 0;
  return () => {
    arrived += 1;
    if (arrived === count) resolve();
    return promise;
  };
}

When("{int} transactions of that pool are open and each opens another one", async function (count: number) {
  const pool = requirePool();
  const allOpen = meetingOf(count);
  // The first to give up would give its connection back, and another inner one could get it just in time:
  // each keeps its connection until no inner one waits any more, so only the limit can end the waits.
  const allSettled = meetingOf(count);
  scenario.codes = await Promise.all(
    Array.from({ length: count }, () =>
      codeOf(() =>
        pool.transaction(async () => {
          await allOpen();
          const inner = pool.transaction(async () => {
            scenario.innerRuns += 1;
          });
          await attempt(() => inner);
          await allSettled();
          await inner;
        }),
      ),
    ),
  );
});

When("a transaction of that pool is open and a query asks for a connection", async function () {
  const pool = requirePool();
  let end = (): void => {};
  const mayEnd = new Promise<void>((resolve) => {
    end = resolve;
  });
  await new Promise<void>((resolve, reject) => {
    pool
      .transaction(async () => {
        resolve();
        await mayEnd;
      })
      .catch(reject);
  });
  scenario.codes = [await codeOf(() => pool.execute(sql`select 1`))];
  end();
});

Then("the query fails with {string}", function (code: string) {
  deepEqual(scenario.codes, [code]);
});

When(
  "a query and a transaction of that pool each take {int} milliseconds",
  async function (milliseconds: number) {
    const pool = requirePool();
    const slow = sql`select pg_sleep(${milliseconds / 1000})`;
    scenario.codes = await Promise.all([
      codeOf(() => pool.execute(slow)),
      codeOf(() => pool.transaction((transaction) => transaction.execute(slow))),
    ]);
  },
);

Then("both end without an error", function () {
  deepEqual(scenario.codes, ["committed", "committed"]);
});

When("a transaction of that pool takes another transaction and a query of the pool", async function () {
  const pool = requirePool();
  await pool.transaction(async () => {
    await pool.transaction((transaction) => transaction.execute(sql`select 1`));
    await pool.execute(sql`select 2 as nested`);
  });
});

When(
  "a transaction of that pool uses a savepoint and starts work that asks for a connection after its end",
  async function () {
    const pool = requirePool();
    const started: Promise<unknown>[] = [];
    await pool.transaction(async (transaction) => {
      await transaction.transaction((savepoint) => savepoint.execute(sql`select 1`));
      started.push(sleep(300).then(() => pool.execute(sql`select 1`)));
    });
    await Promise.all(started);
  },
);

Then(
  "{int} nested connections are reported, one of them for {string}",
  function (count: number, statement: string) {
    equal(scenario.nested.length, count);
    equal(scenario.nested.filter((nested) => nested === statement).length, 1);
  },
);

Then("{int} nested connections are reported", function (count: number) {
  equal(scenario.nested.length, count);
});

Then("each of them fails with {string} and none of the others runs", function (code: string) {
  deepEqual([...new Set(scenario.codes)], [code]);
  equal(scenario.innerRuns, 0);
});

Then("{int} waits for a connection were counted", function (count: number) {
  equal(useConnectionWaits().exceeded() - scenario.countedBefore, count);
});

Then("a transaction of that pool runs", async function () {
  const rows = await requirePool().transaction((transaction) => transaction.execute(sql`select 1 as one`));
  equal(rows[0]?.["one"], 1);
  // The transactions nobody waited for any more got their connection by now, and gave it back unused.
  equal(scenario.innerRuns, 0);
});

Then("the Prometheus endpoint shows {string}", async function (this: PlatformWorld, name: string) {
  const response = await fetch(this.environment.metricsUrl, { headers: { connection: "close" } });
  const text = await response.text();
  ok(
    text.split("\n").some((line) => line.startsWith(name)),
    `The endpoint has no sample of ${name}.`,
  );
});

After(async function () {
  await scenario.pool?.$client.end({ timeout: 5 });
  delete scenario.pool;
  scenario.nested = [];
  scenario.innerRuns = 0;
});
