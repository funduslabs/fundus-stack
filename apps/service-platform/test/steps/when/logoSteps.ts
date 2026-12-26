/**
 * @file Steps on the conversion of logos: uploads that run beside each other,
 * the limit of a tenant, and the child process that converts, which the
 * scenario holds, looks at and starts by itself.
 */
import { deepEqual, equal, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { Given, Then, When } from "@cucumber/cucumber";
import type { IHttpExchange } from "@fundusstack/testing-sdk/steps";
import { sendScenarioRequest } from "../../support/http/sendScenarioRequest.ts";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import {
  endHold,
  endWatch,
  heldConversion,
  holdConversions,
  logoConverters,
  runInPlatform,
} from "../../support/tenancy/logoConverter.ts";
import { logoDocumentOf } from "../../support/tenancy/logoDocumentOf.ts";
import { pngOf } from "../../support/tenancy/pngOf.ts";

/** How long the uploads of a step may take together. */
const TOGETHER = { timeout: 60_000 } as const;

/** The uploads the scenario started, by the alias of who sent them. */
const uploads = new WeakMap<PlatformWorld, Map<string, Promise<IHttpExchange>>>();

/**
 * Uploads a small logo. `If-Match` is outdated, so an upload that was
 * converted is answered with `412`: the platform compares it afterwards.
 */
function upload(world: PlatformWorld, principal: string, tenant: string): Promise<IHttpExchange> {
  const file = readFileSync(new URL("../../fixtures/logos/square.png", import.meta.url));
  world.pendingRequest = {
    headers: { "if-match": '"outdated"' },
    body: logoDocumentOf(world, tenant, file),
  };
  const path = "/api/platform/v1/organization/logo";
  return sendScenarioRequest(world, { method: "PATCH", path, tenant, principal });
}

Given("conversions of logos are held", TOGETHER, async function (this: PlatformWorld) {
  await holdConversions(this);
});

When(
  "{string} starts to upload a logo to {string}",
  function (this: PlatformWorld, principal: string, tenant: string) {
    const started = uploads.get(this) ?? new Map<string, Promise<IHttpExchange>>();
    started.set(principal, upload(this, principal, tenant));
    uploads.set(this, started);
  },
);

When("the conversion is held", TOGETHER, async function (this: PlatformWorld) {
  await heldConversion(this);
});

When("the held conversion goes on", TOGETHER, async function (this: PlatformWorld) {
  await endHold(this, "SIGCONT");
});

When("the conversion is killed", TOGETHER, async function (this: PlatformWorld) {
  await endHold(this, "SIGKILL");
});

Then(
  "the upload of {string} is answered with {int}",
  TOGETHER,
  async function (this: PlatformWorld, principal: string, status: number) {
    const started = uploads.get(this)?.get(principal);
    ok(started !== undefined, `The scenario started no upload of "${principal}".`);
    const { response } = await started;
    equal(response.status, status, response.text);
  },
);

Then("one process converts logos and no other has started", TOGETHER, async function (this: PlatformWorld) {
  // Long enough for another one to start, which the watch would have stopped and recorded.
  await new Promise((resolve) => setTimeout(resolve, 1000));
  const pids = (await endWatch(this)).map(({ pid }) => pid);
  deepEqual(pids, [(await heldConversion(this)).pid]);
});

Then("no process converts logos any more", TOGETHER, async function (this: PlatformWorld) {
  await endWatch(this);
  deepEqual(await logoConverters(this), []);
});

Then(
  "{string} can upload {int} logos to {string} before the platform answers 429",
  TOGETHER,
  async function (this: PlatformWorld, principal: string, count: number, tenant: string) {
    const statuses: number[] = [];
    for (let sent = 0; sent <= count; sent += 1) {
      statuses.push((await upload(this, principal, tenant)).response.status);
    }
    deepEqual(statuses, [...Array.from({ length: count }, () => 412), 429]);
  },
);

Then("its process has an empty environment", TOGETHER, async function (this: PlatformWorld) {
  deepEqual((await heldConversion(this)).environment, []);
});

Then(
  "a program started like it can read its own folder and nothing else, start nothing and take little memory",
  TOGETHER,
  async function (this: PlatformWorld) {
    const [program = "", ...options] = (await heldConversion(this)).command.slice(0, -1);
    const probe = `
      const attempt = (work) => { try { work(); return "allowed"; } catch (error) { return error.code ?? error.name; } };
      const { readFileSync, writeFileSync } = require("node:fs");
      console.log(JSON.stringify({
        own: attempt(() => readFileSync("/app/.output/logos/convertLogo.mjs")),
        service: attempt(() => readFileSync("/app/.output/server/index.mjs")),
        configuration: attempt(() => readFileSync("/etc/fundus/fundus.config.yaml")),
        parent: attempt(() => readFileSync("/proc/1/environ")),
        written: attempt(() => writeFileSync("/tmp/probe", "")),
        process: attempt(() => require("node:child_process").spawnSync("id")),
        code: attempt(() => (0, eval)("1")),
        isHeapSmall: require("node:v8").getHeapStatistics().heap_size_limit <= 256 * 1024 * 1024,
        memory: attempt(() => new WebAssembly.Memory({ initial: 3072 })),
        moreMemory: attempt(() => new WebAssembly.Memory({ initial: 3073 })),
        thread: attempt(() => new (require("node:worker_threads").Worker)("0", { eval: true })),
      }));`;
    const answer = await runInPlatform(
      this,
      `const { execFileSync } = require("node:child_process");
       process.stdout.write(execFileSync(${JSON.stringify(program)}, [...${JSON.stringify(options)}, "-e", ${JSON.stringify(probe)}], { env: {} }));`,
    );
    const denied = "ERR_ACCESS_DENIED";
    deepEqual(answer, {
      own: "allowed",
      service: denied,
      configuration: denied,
      parent: denied,
      written: denied,
      process: denied,
      code: "EvalError",
      isHeapSmall: true,
      memory: "allowed",
      moreMemory: "RangeError",
      thread: denied,
    });
  },
);

Then(
  "the program itself answers an image of {int} × {int} pixels with {string}",
  TOGETHER,
  async function (this: PlatformWorld, width: number, height: number, refusal: string) {
    const [program = "", ...options] = (await heldConversion(this)).command;
    // The platform refuses the image by its header, so the program gets it directly.
    const rows = Buffer.alloc((Math.ceil(width / 8) + 1) * height);
    const file = pngOf({ width, height, data: deflateSync(rows) });
    const answer = await runInPlatform(
      this,
      `const { spawnSync } = require("node:child_process");
       const input = Buffer.from("${file.toString("base64")}", "base64");
       const { status, signal, stdout } = spawnSync(${JSON.stringify(program)}, ${JSON.stringify(options)}, { env: {}, input, timeout: 7000 });
       console.log(JSON.stringify({ status, signal, output: String(stdout) }));`,
    );
    // An answer, neither a crash nor the end of its time.
    deepEqual(answer, { status: 0, signal: null, output: `ready\n${JSON.stringify({ refusal })}` });
  },
);
