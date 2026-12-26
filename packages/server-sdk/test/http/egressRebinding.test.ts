import { Agent, createServer, get } from "node:http";
import type * as Dns from "node:dns";
import type { AddressInfo } from "node:net";
import { createAddressGuard } from "@fundusstack/server-sdk/http";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

/** What the name server answers next for `rebinding.test`, one address after the other. */
const answers = vi.hoisted((): string[] => []);

vi.mock("node:dns", async (importOriginal) => ({
  ...(await importOriginal<typeof Dns>()),
  lookup: (_host: string, _options: unknown, callback: (error: null, addresses: object[]) => void) =>
    callback(null, [{ address: answers.shift() ?? "127.0.0.1", family: 4 }]),
}));

describe("a host name that changes its address between a check and the connection", () => {
  let requests = 0;
  const server = createServer((_request, response) => {
    requests += 1;
    response.end("ok");
  });
  beforeAll(async () => {
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  });
  afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

  it("is refused, because the address that is dialled is the one checked", async () => {
    const guard = createAddressGuard();
    if (!guard.isOk) throw new Error(guard.error.detail);
    answers.push("203.0.113.7", "127.0.0.1");
    // A check ahead of the connection sees a public address.
    const checked = await new Promise((resolve) => {
      guard.value.lookup("rebinding.test", {}, (_error, address) => resolve(address));
    });
    expect(checked).toBe("203.0.113.7");
    const port = (server.address() as AddressInfo).port;
    const agent = guard.value.createAgent({ protocol: "http:" });
    const failure = await new Promise((resolve) => {
      get({ host: "rebinding.test", port, path: "/", agent }, resolve).on("error", resolve);
    });
    expect(failure).toMatchObject({ code: "outbound_address_forbidden" });
    expect(requests).toBe(0);
  });

  it("is refused through an agent made elsewhere and guarded", async () => {
    const guard = createAddressGuard();
    if (!guard.isOk) throw new Error(guard.error.detail);
    answers.push("203.0.113.7", "127.0.0.1");
    const checked = await new Promise((resolve) => {
      guard.value.lookup("rebinding.test", {}, (_error, address) => resolve(address));
    });
    expect(checked).toBe("203.0.113.7");
    const port = (server.address() as AddressInfo).port;
    const agent = guard.value.guardAgent(new Agent({ keepAlive: true }));
    const failure = await new Promise((resolve) => {
      get({ host: "rebinding.test", port, path: "/", agent }, resolve).on("error", resolve);
    });
    expect(failure).toMatchObject({ code: "outbound_address_forbidden" });
    expect(requests).toBe(0);
    agent.destroy();
  });
});
