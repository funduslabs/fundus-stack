import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { findFreePort } from "@fundusstack/testing-sdk/environment";

/** The ports `findFreePort` hands out: below the ephemeral ranges of Linux and macOS. */
const FIRST_PORT = 20_000;
const LAST_PORT = 32_767;

/** A process id that runs nowhere: above the largest one Linux and macOS assign. */
const ENDED_PROCESS = 2_147_483_646;

/** Temporary folders of the tests, each the `TMPDIR` of the processes it starts. */
const folders: string[] = [];

afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

/** A new temporary folder whose `fundus-test-ports` holds the claims of the processes that use it. */
function claimsFolder(): { readonly tmp: string; readonly claims: string } {
  const tmp = mkdtempSync(join(tmpdir(), "find-free-port-"));
  folders.push(tmp);
  const claims = join(tmp, "fundus-test-ports");
  mkdirSync(claims);
  return { tmp, claims };
}

/** Claims every port of the range for a process, except the given ones. */
function claimAllBut(claims: string, pid: number, free: readonly number[]): void {
  for (let port = FIRST_PORT; port <= LAST_PORT; port += 1) {
    if (!free.includes(port)) writeFileSync(join(claims, String(port)), String(pid));
  }
}

/** What a process of `startProcess` returned: its id and its ports, each with the content of its claim file. */
interface ProcessPorts {
  readonly pid: number;
  readonly ports: readonly { readonly port: number; readonly owner: string }[];
}

/**
 * Starts a process with `tmp` as `TMPDIR` that runs `findFreePort` `count`
 * times and reports the ports with the claim file each had, then runs on,
 * holding its claims, until it is ended.
 */
function startProcess(
  tmp: string,
  count: number,
): { readonly ports: Promise<ProcessPorts>; readonly end: () => Promise<void> } {
  const script = `
    import { readFileSync } from "node:fs";
    import { join } from "node:path";
    import { tmpdir } from "node:os";
    import { findFreePort } from "@fundusstack/testing-sdk/environment";
    const ports = [];
    for (let i = 0; i < ${count}; i += 1) {
      const port = await findFreePort();
      ports.push({ port, owner: readFileSync(join(tmpdir(), "fundus-test-ports", String(port)), "utf8") });
    }
    console.log(JSON.stringify({ pid: process.pid, ports }));
    process.stdin.resume();
    process.stdin.once("end", () => process.exit(0));`;
  const child = spawn(process.execPath, ["--input-type=module", "-e", script], {
    cwd: join(import.meta.dirname, ".."),
    env: { ...process.env, TMPDIR: tmp },
    stdio: ["pipe", "pipe", "inherit"],
  });
  const exited = new Promise<void>((resolve) => child.once("exit", () => resolve()));
  const ports = new Promise<ProcessPorts>((resolve, reject) => {
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => {
      output += chunk.toString("utf8");
      if (output.includes("\n")) resolve(JSON.parse(output) as ProcessPorts);
    });
    child.once("exit", (code) => reject(new Error(`The process ended with ${code} before it reported.`)));
  });
  return {
    ports,
    end: async () => {
      child.stdin.end();
      await exited;
    },
  };
}

/** Runs `findFreePort` `count` times in a process of its own and ends it once it reported. */
async function portsOfProcess(tmp: string, count: number): Promise<ProcessPorts> {
  const started = startProcess(tmp, count);
  try {
    return await started.ports;
  } finally {
    await started.end();
  }
}

describe("findFreePort", () => {
  it("returns a port below the ephemeral ranges on which a server can listen", async () => {
    const port = await findFreePort();
    expect(port).toBeGreaterThanOrEqual(FIRST_PORT);
    expect(port).toBeLessThanOrEqual(LAST_PORT);
    const server: Server = createServer((socket) => socket.destroy());
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(port, resolve);
    });
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("never returns a port twice while the processes that got it run", async () => {
    const { tmp, claims } = claimsFolder();
    const processes = [1, 2, 3, 4].map(() => startProcess(tmp, 100));
    // All four run until each has its ports, so none releases a claim before another one looks for a port.
    const results = await Promise.all(processes.map((started) => started.ports));
    await Promise.all(processes.map((started) => started.end()));
    const ports = results.flatMap((result) => result.ports.map(({ port }) => port));
    expect(new Set(ports).size).toBe(400);
    for (const result of results) {
      for (const { owner } of result.ports) expect(owner).toBe(String(result.pid));
    }
    // Each process released its claims when it ended.
    expect(readdirSync(claims)).toEqual([]);
  }, 60_000);

  it("skips the ports a running process claimed and those something else listens on", async () => {
    const { tmp, claims } = claimsFolder();
    // Held by this process among the real claims, so no other test takes them meanwhile.
    const taken = await findFreePort();
    const free = await findFreePort();
    // This test's process runs, so its claims are held.
    claimAllBut(claims, process.pid, [taken, free]);
    // It only holds the port: a connection, such as a tool on the machine that probes new ports, would keep it from closing.
    const server: Server = createServer((socket) => socket.destroy());
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(taken, resolve);
    });
    try {
      const { ports } = await portsOfProcess(tmp, 1);
      expect(ports.map(({ port }) => port)).toEqual([free]);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  }, 60_000);

  it("takes over the claim of a process that ended without releasing it", async () => {
    const { tmp, claims } = claimsFolder();
    const stale = await findFreePort();
    claimAllBut(claims, process.pid, [stale]);
    writeFileSync(join(claims, String(stale)), String(ENDED_PROCESS));
    const { pid, ports } = await portsOfProcess(tmp, 1);
    expect(ports).toEqual([{ port: stale, owner: String(pid) }]);
  }, 60_000);

  it("leaves a claim that is still being written alone", async () => {
    const { tmp, claims } = claimsFolder();
    const writing = await findFreePort();
    const free = await findFreePort();
    claimAllBut(claims, process.pid, [writing, free]);
    // Created and not yet written, as between the creation of a claim file and the write of its owner.
    writeFileSync(join(claims, String(writing)), "");
    const { ports } = await portsOfProcess(tmp, 1);
    expect(ports.map(({ port }) => port)).toEqual([free]);
  }, 60_000);
});
