/**
 * @file Database test (policy 06 § 6.6) of the lock of background jobs: what
 * their connections hold in PostgreSQL while they run.
 */
import { attempt } from "@fundusstack/platform-sdk/core";
import { useDatabase } from "@fundusstack/testing-sdk/environment";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { deepEqual, equal, ok } from "node:assert/strict";
import { randomInt } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { Before, Given, Then, When } from "@cucumber/cucumber";
import { sql } from "drizzle-orm";
import type { IPlatformDatabase } from "../../../src/interfaces/IPlatformDatabase.ts";
import { withJobLock } from "../../../src/repositories/withJobLock.ts";
import { applicationUrl } from "../../support/database/applicationUrl.ts";
import { superuserUrl } from "../../support/database/superuserUrl.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";

/** What a scenario saw of its jobs. */
interface JobLockScenario {
  /** The lock of the scenario, which no job of the service has. */
  key: number;
  /** `start` and `end` of the jobs, in the order they happened. */
  steps: string[];
  /** The state of the connection of each job in `pg_stat_activity` while the job waited. */
  states: string[];
  /** The backend that held the lock and those that did the work of each job. */
  backends: { readonly holder: number; readonly workers: readonly number[] }[];
  /** Ends the transaction that holds the lock. */
  release: () => void;
  /** The job that was started and not awaited. */
  running: Promise<unknown>;
  /** Whether the query after the lost connection failed. */
  hasFailed: boolean;
}

const scenario: JobLockScenario = {
  key: 0,
  steps: [],
  states: [],
  backends: [],
  release: () => {},
  running: Promise.resolve(),
  hasFailed: false,
};

Before(function () {
  Object.assign(scenario, {
    key: randomInt(1, 2 ** 31),
    steps: [],
    states: [],
    backends: [],
    hasFailed: false,
  });
});

/** Runs a job with the lock of the scenario. */
function runJob<TResult>(
  world: PlatformWorld,
  work: (database: IPlatformDatabase) => Promise<TResult>,
): Promise<TResult> {
  const pool = {
    url: applicationUrl(world),
    connectionWait: 5_000,
    onNested: () => {
      scenario.steps.push("nested connection");
    },
  };
  return withJobLock({ pool, key: scenario.key, work });
}

/** The backend of a job's connection. */
async function backendOf(database: Pick<IPlatformDatabase, "execute">): Promise<number> {
  const [row] = await database.execute(sql`select pg_backend_pid() as pid`);
  return Number(row?.["pid"]);
}

/** The backend that holds the lock of the scenario and the state of its connection. */
async function holderOf(world: PlatformWorld): Promise<{ readonly pid: number; readonly state: string }> {
  return useDatabase(superuserUrl(world), async (watcher) => {
    const rows = await watcher<{ pid: number; state: string }[]>`
      select a.pid, a.state from pg_locks l join pg_stat_activity a on a.pid = l.pid
      where l.locktype = 'advisory' and l.granted and l.classid = 0 and l.objid = ${scenario.key}`;
    const [holder] = rows;
    ok(holder !== undefined && rows.length === 1, `${rows.length} connections hold the lock.`);
    return holder;
  });
}

When(
  "two jobs with the same lock start at once and each waits {int} milliseconds outside a transaction",
  async function (this: PlatformWorld, milliseconds: number) {
    const job = (): Promise<void> =>
      runJob(this, async (database) => {
        scenario.steps.push("start");
        const first = await database.transaction(backendOf);
        await sleep(milliseconds);
        const { pid, state } = await holderOf(this);
        scenario.states.push(state);
        scenario.backends.push({ holder: pid, workers: [first, await backendOf(database)] });
        scenario.steps.push("end");
      });
    await Promise.all([job(), job()]);
  },
);

Then("the jobs ran one after the other", function () {
  deepEqual(scenario.steps, ["start", "end", "start", "end"]);
});

Then("neither had a transaction open while it waited", function () {
  deepEqual(scenario.states, ["idle", "idle"]);
});

Then("each did its work with the connection that held the lock", function () {
  for (const { holder, workers } of scenario.backends) deepEqual(workers, [holder, holder]);
});

Given("a transaction holds the lock of the job", async function (this: PlatformWorld) {
  const mayEnd = new Promise<void>((resolve) => {
    scenario.release = resolve;
  });
  await new Promise<void>((resolve, reject) => {
    useDatabase(applicationUrl(this), (holder) =>
      holder.begin(async (transaction) => {
        await transaction`select pg_advisory_xact_lock(${scenario.key})`;
        resolve();
        await mayEnd;
      }),
    ).catch(reject);
  });
});

When("the job starts", function (this: PlatformWorld) {
  scenario.running = runJob(this, async () => {
    scenario.steps.push("start");
  });
});

Then("the job does not run until that transaction ends", async function (this: PlatformWorld) {
  await useDatabase(superuserUrl(this), (watcher) =>
    waitUntil(
      async () => {
        const rows = await watcher`select 1 from pg_locks
          where locktype = 'advisory' and not granted and classid = 0 and objid = ${scenario.key}`;
        return rows.length === 1 ? true : undefined;
      },
      { timeoutMs: 10_000, intervalMs: 50, description: "the job to wait for the lock" },
    ),
  );
  deepEqual(scenario.steps, []);
  scenario.release();
  await scenario.running;
  deepEqual(scenario.steps, ["start"]);
});

When("the connection of a running job is ended by the server", async function (this: PlatformWorld) {
  await attempt(() =>
    runJob(this, async (database) => {
      const { pid } = await holderOf(this);
      await useDatabase(superuserUrl(this), (watcher) => watcher`select pg_terminate_backend(${pid})`);
      // The job is busy elsewhere while its connection ends.
      await sleep(500);
      scenario.hasFailed = !(await attempt(() => backendOf(database))).isOk;
    }),
  );
});

Then("the job fails at its next query", function () {
  equal(scenario.hasFailed, true);
});

Then("another job with the same lock runs", async function (this: PlatformWorld) {
  equal(await runJob(this, async () => "ran"), "ran");
});
