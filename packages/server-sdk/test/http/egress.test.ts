import { Agent, createServer, get, type Server } from "node:http";
import type { LookupFunction } from "node:net";
import type { AddressInfo } from "node:net";
import type { IResult } from "@fundusstack/platform-sdk/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  ALWAYS_FORBIDDEN_NETWORKS,
  createAddressGuard,
  createProtectedAddressGuard,
  type IProtectedAddressGuard,
  resolveHostAddresses,
} from "@fundusstack/server-sdk/http";

/** The value of a result; fails the test on an error. */
function valueOf<TValue>(result: IResult<TValue, { readonly detail: string }>): TValue {
  if (!result.isOk) throw new Error(result.error.detail);
  return result.value;
}

/** An address guard of a valid input. */
const guardOf = (...input: Parameters<typeof createAddressGuard>) => valueOf(createAddressGuard(...input));

/** A protected address guard of a valid input. */
const protectedGuardOf = (...input: Parameters<typeof createProtectedAddressGuard>) =>
  valueOf(createProtectedAddressGuard(...input));

/** The current guard of a protected address guard. */
const currentOf = async (guard: IProtectedAddressGuard, signal?: AbortSignal) =>
  valueOf(await guard.current(signal));

describe("createAddressGuard", () => {
  const guard = guardOf({ forbidden: ["10.1.2.3", "192.168.7.0/24", "fd12::/16"] });

  it("refuses metadata, link-local, loopback and unspecified addresses", () => {
    for (const address of [
      "169.254.169.254",
      "169.254.1.1",
      "fd00:ec2::254",
      "fe80::1",
      "127.0.0.1",
      "127.9.9.9",
    ]) {
      expect(guard.isForbidden(address)).toBe(true);
    }
    for (const address of ["::1", "::", "0.0.0.0", "[::1]"]) expect(guard.isForbidden(address)).toBe(true);
  });

  it("refuses the metadata services outside link-local", () => {
    for (const address of [
      "100.100.100.200",
      "192.0.0.192",
      "168.63.129.16",
      "fd20:ce::254",
      "::ffff:0:a9fe:a9fe",
    ]) {
      expect(guard.isForbidden(address)).toBe(true);
    }
    expect(guard.isForbidden("100.100.100.201")).toBe(false);
  });

  it("refuses IPv4 written as IPv6", () => {
    for (const address of [
      "::ffff:169.254.169.254",
      "::ffff:a9fe:a9fe",
      "64:ff9b::a9fe:a9fe",
      "::ffff:7f00:1",
    ]) {
      expect(guard.isForbidden(address)).toBe(true);
    }
  });

  it("refuses IPv4 in compressed, upper-case and network-specific NAT64 forms", () => {
    const nat64 = guardOf({ forbidden: ["10.1.2.3"], nat64Prefixes: ["2001:db8:64::/96"] });
    for (const address of [
      "64:ff9b::1",
      "64:FF9B:0:0:0:0:a9fe:a9fe",
      "::a9fe:a9fe",
      "2001:db8:64::a01:203",
    ]) {
      expect(nat64.isForbidden(address)).toBe(true);
    }
    expect(nat64.isForbidden("2001:db8:65::a01:203")).toBe(false);
    expect(nat64.isForbidden("fe80::1%eth0")).toBe(true);
    expect(createAddressGuard({ nat64Prefixes: ["2001:db8:64::/64"] })).toMatchObject({
      isOk: false,
      error: { code: "invalid_config" },
    });
  });

  it("refuses the IPv4 equivalent of a forbidden NAT64 address", () => {
    const guard64 = guardOf({
      forbidden: ["64:ff9b::a00:5", "2001:db8:64::a00:6"],
      nat64Prefixes: ["2001:db8:64::/96"],
    });
    expect(guard64.isForbidden("10.0.0.5")).toBe(true);
    expect(guard64.isForbidden("10.0.0.6")).toBe(true);
    expect(guard64.isForbidden("::ffff:10.0.0.5")).toBe(true);
    expect(guard64.isForbidden("10.0.0.7")).toBe(false);
  });

  it("keeps ::1 loopback under isLoopbackAllowed and :: refused", () => {
    const local = guardOf({ isLoopbackAllowed: true });
    expect(local.isForbidden("::1")).toBe(false);
    expect(local.isForbidden("127.0.0.1")).toBe(false);
    expect(local.isForbidden("::")).toBe(true);
    expect(local.isForbidden("::a9fe:a9fe")).toBe(true);
  });

  it("refuses the product's addresses and networks, and anything that is no address", () => {
    expect(guard.isForbidden("10.1.2.3")).toBe(true);
    expect(guard.isForbidden("192.168.7.40")).toBe(true);
    expect(guard.isForbidden("fd12::5")).toBe(true);
    expect(guard.isForbidden("example.com")).toBe(true);
  });

  it("allows private and public networks it was not told about", () => {
    for (const address of [
      "10.1.2.4",
      "192.168.8.1",
      "172.16.0.1",
      "fd13::1",
      "93.184.215.14",
      "2001:db8::1",
    ]) {
      expect(guard.isForbidden(address)).toBe(false);
    }
  });

  it("fails on an entry that is no address or network", () => {
    expect(createAddressGuard({ forbidden: ["intranet"] })).toMatchObject({
      isOk: false,
      error: { code: "invalid_config" },
    });
    expect(createAddressGuard({ forbidden: ["10.0.0.0/33"] })).toMatchObject({
      isOk: false,
      error: { code: "invalid_config" },
    });
  });

  it("checks IP literals in URLs and lets host names pass to the lookup", () => {
    expect(guard.checkHostAllowed("[::1]")).toMatchObject({
      isOk: false,
      error: { code: "outbound_address_forbidden" },
    });
    expect(guard.checkHostAllowed("169.254.169.254")).toMatchObject({
      isOk: false,
      error: { detail: expect.stringMatching(/must not be reached/u) },
    });
    expect(guard.checkHostAllowed("10.0.0.1")).toEqual({ isOk: true, value: undefined });
    expect(guard.checkHostAllowed("mcp.example.com")).toEqual({ isOk: true, value: undefined });
  });

  it("fails a lookup whose every address is forbidden", async () => {
    const error = await new Promise<Error | null>((resolve) => {
      guard.lookup("localhost", {}, (failure) => resolve(failure));
    });
    expect(error).toBeInstanceOf(Error);
    expect(error).toMatchObject({ code: "outbound_address_forbidden", status: 502 });
  });

  it("lists the fixed networks", () => {
    expect(ALWAYS_FORBIDDEN_NETWORKS).toContain("169.254.0.0/16");
    expect(ALWAYS_FORBIDDEN_NETWORKS).not.toContain("10.0.0.0/8");
  });
});

describe("createAgent", () => {
  // A real server, not MSW: the guard sits in the agent's connection, which MSW never opens.
  let server: Server;
  let port = 0;

  beforeAll(async () => {
    server = createServer((_request, response) => response.end("ok"));
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    port = (server.address() as AddressInfo).port;
  });
  afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

  /** The status of a GET through the agent, or the error that stopped it. */
  function fetchThrough(agentGuard: ReturnType<typeof guardOf>, host: string): Promise<number | Error> {
    const agent = agentGuard.createAgent({ protocol: "http:" });
    return new Promise((resolve) => {
      const request = get({ host, port, path: "/", agent }, (response) => {
        response.resume();
        resolve(response.statusCode ?? 0);
      });
      request.on("error", resolve);
    });
  }

  it("refuses a forbidden IP literal and a host name resolving to one", async () => {
    const literal = await fetchThrough(guardOf(), "127.0.0.1");
    expect(literal).toMatchObject({ code: "outbound_address_forbidden" });
    const named = await fetchThrough(guardOf(), "localhost");
    expect(named).toMatchObject({ code: "outbound_address_forbidden" });
  });

  it("connects when the address is allowed", async () => {
    const local = guardOf({ isLoopbackAllowed: true });
    expect(await fetchThrough(local, "127.0.0.1")).toBe(200);
    expect(await fetchThrough(local, "localhost")).toBe(200);
    expect(local.isForbidden("169.254.169.254")).toBe(true);
  });

  it("refuses the product's addresses even with loopback allowed", async () => {
    const local = guardOf({ isLoopbackAllowed: true, forbidden: ["127.0.0.1"] });
    expect(await fetchThrough(local, "127.0.0.1")).toMatchObject({ code: "outbound_address_forbidden" });
  });
});

/** A lookup of a caller that answers loopback for every name, which a guarded agent must not use. */
const lenient: LookupFunction = (_hostname, options, callback) =>
  options.all === true
    ? callback(null, [{ address: "127.0.0.1", family: 4 }])
    : callback(null, "127.0.0.1", 4);

describe("guardAgent", () => {
  // A real server, not MSW: the guard sits in the agent's connection, which MSW never opens.
  let server: Server;
  let port = 0;
  let connections = 0;

  beforeAll(async () => {
    server = createServer((_request, response) => response.end("ok"));
    server.on("connection", () => {
      connections += 1;
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    port = (server.address() as AddressInfo).port;
  });
  afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

  /** The status of a GET through the agent, or the error that stopped it. */
  function fetchThrough(agent: Agent, host: string, lookup?: LookupFunction): Promise<number | Error> {
    return new Promise((resolve) => {
      const request = get(
        { host, port, path: "/", agent, ...(lookup === undefined ? {} : { lookup }) },
        (response) => {
          response.resume();
          resolve(response.statusCode ?? 0);
        },
      );
      request.on("error", resolve);
    });
  }

  it("refuses a forbidden IP literal and a host name resolving to one, and opens no connection", async () => {
    const before = connections;
    const agent = guardOf().guardAgent(new Agent({ keepAlive: true }));
    expect(await fetchThrough(agent, "127.0.0.1")).toMatchObject({ code: "outbound_address_forbidden" });
    expect(await fetchThrough(agent, "localhost")).toMatchObject({ code: "outbound_address_forbidden" });
    expect(connections).toBe(before);
    agent.destroy();
  });

  it("replaces the lookup a request brings", async () => {
    const before = connections;
    const agent = guardOf().guardAgent(new Agent());
    expect(await fetchThrough(agent, "localhost", lenient)).toMatchObject({
      code: "outbound_address_forbidden",
    });
    expect(connections).toBe(before);
  });

  it("returns the agent it was given, which connects when the address is allowed", async () => {
    const original = new Agent();
    const agent = guardOf({ isLoopbackAllowed: true }).guardAgent(original);
    expect(agent).toBe(original);
    expect(await fetchThrough(agent, "127.0.0.1")).toBe(200);
    expect(await fetchThrough(agent, "localhost")).toBe(200);
  });
});

describe("resolveHostAddresses", () => {
  it("resolves host names and keeps IP literals", async () => {
    const addresses = await resolveHostAddresses(["localhost", "10.0.0.9", "[fd12::1]"]);
    expect(addresses).toContain("10.0.0.9");
    expect(addresses).toContain("fd12::1");
    expect(addresses.some((address) => address === "127.0.0.1" || address === "::1")).toBe(true);
  });
});

describe("createProtectedAddressGuard", () => {
  it("refuses the protected hosts once they are resolved", async () => {
    const guard = protectedGuardOf({ protectedHosts: ["10.20.30.40", "localhost"] });
    const current = await currentOf(guard);
    expect(current.isForbidden("10.20.30.40")).toBe(true);
    expect(current.isForbidden("10.20.30.41")).toBe(false);
    expect(guard.protectedAddresses()).toContain("10.20.30.40");
    expect(await currentOf(guard)).toBe(current);
    guard.close();
  });

  it("fails while a protected host was never resolved", async () => {
    const failed: string[] = [];
    const guard = protectedGuardOf({
      protectedHosts: ["no-such-host.invalid"],
      onResolveFailed: (host) => failed.push(host),
    });
    await expect(guard.current()).resolves.toMatchObject({
      isOk: false,
      error: { code: "outbound_guard_unavailable" },
    });
    expect(failed).toEqual(["no-such-host.invalid"]);
    guard.close();
  });

  it("stops waiting for the first resolution when the caller aborts", async () => {
    const guard = protectedGuardOf({ protectedHosts: ["no-such-host.invalid"] });
    const controller = new AbortController();
    controller.abort(new Error("cancelled"));
    await expect(guard.current(controller.signal)).rejects.toThrow("cancelled");
    guard.close();
  });

  it("allows protected addresses on loopback only with isLoopbackAllowed", async () => {
    const guard = protectedGuardOf({
      protectedHosts: ["127.0.0.1", "10.0.0.7"],
      isLoopbackAllowed: true,
    });
    const current = await currentOf(guard);
    expect(guard.protectedAddresses()).toEqual(["10.0.0.7"]);
    expect(current.isForbidden("127.0.0.1")).toBe(false);
    expect(current.isForbidden("169.254.169.254")).toBe(true);
    guard.close();
  });
});
