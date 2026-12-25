/**
 * @file Requests over the kept connections of one client, as a proxy in front
 * of the gateway sends those of everybody: bodies that a service stops
 * reading, and the requests of others after them.
 */
import { deepStrictEqual } from "node:assert/strict";
import { Agent, request as httpRequest } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { After, Then, When } from "@cucumber/cucumber";
import type { GatewayWorld } from "../support/interfaces/GatewayWorld.ts";

/** An answer after this time waited for a connection: Node.js closes an idle one after 5 seconds. */
const WAIT_MS = 2_000;

/** Into how many parts a body is cut that arrives slowly, and the time between two of them. */
const PARTS = 5;
const PAUSE_MS = 40;

/** The client of a scenario: its kept connections, and the answers to its large bodies. */
interface IClient {
  readonly agent: Agent;
  readonly answers: string[];
}

const clients = new WeakMap<GatewayWorld, IClient>();

/** The client of the scenario, a new one at its first request. */
function clientOf(world: GatewayWorld): IClient {
  const client = clients.get(world) ?? { agent: new Agent({ keepAlive: true }), answers: [] };
  clients.set(world, client);
  return client;
}

/** Sends the parts of a body, with a pause after each when it is to arrive slowly. */
async function post(
  world: GatewayWorld,
  input: { readonly host: string; readonly path: string; readonly parts: readonly string[] },
): Promise<string> {
  const { gateway } = world.environment;
  const { agent } = clientOf(world);
  const startedAt = Date.now();
  const status = await new Promise<string>((resolve) => {
    const { path, host } = input;
    const outgoing = httpRequest(
      { host: "127.0.0.1", port: gateway.port, agent, method: "POST", path, headers: { host } },
      (answer) => {
        answer.resume();
        answer.once("end", () => resolve(String(answer.statusCode)));
      },
    );
    outgoing.on("error", (error) => resolve(error.message));
    void (async () => {
      for (const part of input.parts) {
        outgoing.write(part);
        if (input.parts.length > 1) await sleep(PAUSE_MS);
      }
      outgoing.end();
    })();
  });
  return Date.now() - startedAt < WAIT_MS ? status : `${status} after ${Date.now() - startedAt} ms`;
}

When(
  /^a client sends (\d+) bodies of (\d+) bytes to "([^"]+)" at "([^"]+)"( in parts)?$/u,
  { timeout: 60_000 },
  async function (
    this: GatewayWorld,
    count: string,
    bytes: string,
    path: string,
    host: string,
    slowly: string | null,
  ) {
    const parts = slowly === null ? 1 : PARTS;
    const body = Array.from({ length: parts }, () => "x".repeat(Number(bytes) / parts));
    for (let sent = 0; sent < Number(count); sent += 1)
      clientOf(this).answers.push(await post(this, { host, path, parts: body }));
  },
);

Then("every one of them is answered with {int}", function (this: GatewayWorld, status: number) {
  const { answers } = clientOf(this);
  deepStrictEqual(answers, Array(answers.length).fill(String(status)));
});

Then(
  "{int} POSTs to {string} at {string} are answered with {int} without a wait",
  { timeout: 120_000 },
  async function (this: GatewayWorld, count: number, path: string, host: string, status: number) {
    // A slow body goes on after its answer: every connection is back before the first request of somebody else.
    await sleep(PARTS * PAUSE_MS * 2);
    const answers: string[] = [];
    for (let sent = 0; sent < count; sent += 1) answers.push(await post(this, { host, path, parts: ["{}"] }));
    deepStrictEqual(answers, Array(count).fill(String(status)));
  },
);

After(function (this: GatewayWorld) {
  clients.get(this)?.agent.destroy();
});
