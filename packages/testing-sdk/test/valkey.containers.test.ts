import { once } from "node:events";
import { connect } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  type IStartedContainer,
  startValkey,
  type IValkeyEndpoint,
} from "@fundusstack/testing-sdk/environment";

/** Starting a container can take a while on a cold Docker. */
const CONTAINER_TIMEOUT = 120_000;

let valkey: IStartedContainer<IValkeyEndpoint>;

beforeAll(async () => {
  valkey = await startValkey();
}, CONTAINER_TIMEOUT);

afterAll(async () => {
  await valkey?.container.stop();
});

/** Sends one inline command over RESP and returns the first reply. */
async function sendCommand(url: string, command: string): Promise<string> {
  const { hostname, port } = new URL(url);
  const socket = connect(Number(port), hostname);
  try {
    await once(socket, "connect");
    socket.write(`${command}\r\n`);
    const [reply] = (await once(socket, "data")) as [Buffer];
    return reply.toString("utf8");
  } finally {
    socket.destroy();
  }
}

describe("startValkey", () => {
  it("answers on the endpoint's URL", async () => {
    expect(valkey.endpoint.url).toMatch(/^redis:\/\//u);
    expect(await sendCommand(valkey.endpoint.url, "PING")).toBe("+PONG\r\n");
  });

  it("runs without persistence", async () => {
    expect(await sendCommand(valkey.endpoint.url, "CONFIG GET appendonly")).toContain("no");
  });
});
