/**
 * @file Looks at the child process that converts a logo from inside the
 * container of `service-platform`, and stops and continues it, so a scenario
 * decides how long a conversion takes.
 */
import { ok } from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";

/** A child process that converts a logo, as the kernel shows it. */
export interface LogoConverter {
  readonly pid: number;
  /** Its program and arguments. */
  readonly command: readonly string[];
  /** Its environment, `NAME=value` each. */
  readonly environment: readonly string[];
}

/** A watch for conversions in the container. */
interface ConverterWatch {
  /** The file that tells the watch to end. */
  readonly end: string;
  /** Every process that converted a logo since it began, each stopped as soon as it existed. */
  readonly converters: Promise<readonly LogoConverter[]>;
  /** The first of them. */
  readonly first: Promise<LogoConverter>;
}

/** The watches of the scenarios. */
const watches = new WeakMap<PlatformWorld, ConverterWatch>();

/** Lists the processes whose program is `convertLogo.mjs`; runs in the container. */
const LIST = `
const { readdirSync, readFileSync } = require("node:fs");
const words = (path) => { try { return readFileSync(path, "utf8").split("\\0").filter(Boolean); } catch { return []; } };
const converters = () => readdirSync("/proc").filter((name) => /^[0-9]+$/.test(name))
  .map((pid) => ({ pid: Number(pid), command: words("/proc/" + pid + "/cmdline") }))
  .filter(({ command }) => command.at(-1)?.endsWith("/convertLogo.mjs"))
  .map((process) => ({ ...process, environment: words("/proc/" + process.pid + "/environ") }));
`;

/** Runs a script with Node.js in the container of the platform and returns what it prints as JSON. */
export async function runInPlatform(world: PlatformWorld, script: string): Promise<unknown> {
  const { output, exitCode } = await world.environment.platform.container.exec(["node", "-e", script]);
  ok(exitCode === 0, output);
  return JSON.parse(output);
}

/** The processes that convert a logo now. */
export async function logoConverters(world: PlatformWorld): Promise<readonly LogoConverter[]> {
  return (await runInPlatform(
    world,
    `${LIST} console.log(JSON.stringify(converters()));`,
  )) as readonly LogoConverter[];
}

/** Waits until a file exists in the container of the platform. */
function fileInPlatform(world: PlatformWorld, path: string): Promise<unknown> {
  return waitUntil(
    async () => {
      const { exitCode } = await world.environment.platform.container.exec(["test", "-e", path]);
      return exitCode === 0 ? true : undefined;
    },
    { timeoutMs: 15_000, intervalMs: 100, description: `the file ${path} in the platform's container` },
  );
}

/** Stops every conversion from now on as soon as its process exists; returns once the watch has begun. */
export async function holdConversions(world: PlatformWorld): Promise<void> {
  const sign = `/tmp/${randomUUID()}`;
  const converters = runInPlatform(
    world,
    `${LIST}
    const { existsSync, renameSync, writeFileSync } = require("node:fs");
    const seen = new Map();
    writeFileSync("${sign}.begun", "");
    const until = Date.now() + 40000;
    const look = () => {
      for (const found of converters().filter(({ pid }) => !seen.has(pid))) {
        try { process.kill(found.pid, "SIGSTOP"); } catch {}
        seen.set(found.pid, found);
        writeFileSync("${sign}.new", JSON.stringify([...seen.values()][0]));
        renameSync("${sign}.new", "${sign}.first");
      }
      if (existsSync("${sign}.end") || Date.now() > until) console.log(JSON.stringify([...seen.values()]));
      else setTimeout(look, 2);
    };
    look();`,
  ) as Promise<readonly LogoConverter[]>;
  // Reported by the step that needs it.
  converters.catch(() => undefined);
  await fileInPlatform(world, `${sign}.begun`);
  const first = fileInPlatform(world, `${sign}.first`).then(() =>
    runInPlatform(world, `console.log(require("node:fs").readFileSync("${sign}.first", "utf8"));`),
  ) as Promise<LogoConverter>;
  first.catch(() => undefined);
  watches.set(world, { end: `${sign}.end`, converters, first });
}

/** The watch of the scenario. */
function requireWatch(world: PlatformWorld): ConverterWatch {
  const watch = watches.get(world);
  ok(watch !== undefined, "The scenario holds no conversion: add Given conversions of logos are held.");
  return watch;
}

/** The first conversion the scenario holds, once it has begun. */
export function heldConversion(world: PlatformWorld): Promise<LogoConverter> {
  return requireWatch(world).first;
}

/** Ends the watch, so later conversions run, and returns every one there was meanwhile. */
export async function endWatch(world: PlatformWorld): Promise<readonly LogoConverter[]> {
  const { end, converters } = requireWatch(world);
  await runInPlatform(world, `require("node:fs").writeFileSync("${end}", ""); console.log("null");`);
  return converters;
}

/** Ends the watch and continues or kills the conversions it stopped. */
export async function endHold(world: PlatformWorld, signal: "SIGCONT" | "SIGKILL"): Promise<void> {
  const pids = (await endWatch(world)).map(({ pid }) => pid);
  await runInPlatform(
    world,
    `for (const pid of ${JSON.stringify(pids)}) process.kill(pid, "${signal}"); console.log("null");`,
  );
}
