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

/** The pool of the scenario, or a failure when it created none. */
function requirePool(): IPlatformDatabase {
  ok(scenario.pool !== undefined, "The scenario created no pool.");
  return scenario.pool;
}

Given(
  "a pool of {int} connections for which a transaction waits {int} milliseconds",
  function (this: PlatformWorld, poolSize: number, connectionWait: number) {
    const url = applicationUrl(this);
    scenario.pool = createDatabase({
      url,
      poolSize,
      connectionWait,
      onNested: ({ statement }) => scenario.nested.push(statement),
    });
    scenario.countedBefore = useConnectionWaits().exceeded();
  },
);

When("{int} transactions of that pool are open and each opens another one", async function (count: number) {
  const pool = requirePool();
  let open = 0;
  let markAllOpen = (): void => {};
  const allOpen = new Promise<void>((resolve) => {
    markAllOpen = resolve;
  });
  scenario.codes = await Promise.all(
    Array.from({ length: count }, () =>
      codeOf(() =>
        pool.transaction(async () => {
          open += 1;
          if (open === count) markAllOpen();
          await allOpen;
          await pool.transaction(async () => {
            scenario.innerRuns += 1;
          });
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
