import { createServer, get, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { FundusError } from "@fundusstack/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  alwaysForbiddenNetworks,
  createAddressGuard,
  createProtectedAddressGuard,
  resolveHostAddresses,
} from "@fundusstack/server";

describe("createAddressGuard", () => {
  const guard = createAddressGuard({ forbidden: ["10.1.2.3", "192.168.7.0/24", "fd12::/16"] });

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
    const nat64 = createAddressGuard({ forbidden: ["10.1.2.3"], nat64Prefixes: ["2001:db8:64::/96"] });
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
    expect(() => createAddressGuard({ nat64Prefixes: ["2001:db8:64::/64"] })).toThrow(RangeError);
  });

  it("refuses the IPv4 equivalent of a forbidden NAT64 address", () => {
    const guard64 = createAddressGuard({
      forbidden: ["64:ff9b::a00:5", "2001:db8:64::a00:6"],
      nat64Prefixes: ["2001:db8:64::/96"],
    });
    expect(guard64.isForbidden("10.0.0.5")).toBe(true);
    expect(guard64.isForbidden("10.0.0.6")).toBe(true);
    expect(guard64.isForbidden("::ffff:10.0.0.5")).toBe(true);
    expect(guard64.isForbidden("10.0.0.7")).toBe(false);
  });

  it("keeps ::1 loopback under allowLoopback and :: refused", () => {
    const local = createAddressGuard({ allowLoopback: true });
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
    expect(() => createAddressGuard({ forbidden: ["intranet"] })).toThrow(RangeError);
    expect(() => createAddressGuard({ forbidden: ["10.0.0.0/33"] })).toThrow(RangeError);
  });

  it("checks IP literals in URLs and lets host names pass to the lookup", () => {
    expect(() => guard.assertHostAllowed("[::1]")).toThrow(FundusError);
    expect(() => guard.assertHostAllowed("169.254.169.254")).toThrow(/must not be reached/u);
    expect(() => guard.assertHostAllowed("10.0.0.1")).not.toThrow();
    expect(() => guard.assertHostAllowed("mcp.example.com")).not.toThrow();
  });

  it("fails a lookup whose every address is forbidden", async () => {
    const error = await new Promise<Error | null>((resolve) => {
      guard.lookup("localhost", {}, (failure) => resolve(failure));
    });
    expect(error).toBeInstanceOf(FundusError);
    expect((error as FundusError).code).toBe("outbound_address_forbidden");
  });

  it("lists the fixed networks", () => {
    expect(alwaysForbiddenNetworks).toContain("169.254.0.0/16");
    expect(alwaysForbiddenNetworks).not.toContain("10.0.0.0/8");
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
  function fetchThrough(
    agentGuard: ReturnType<typeof createAddressGuard>,
    host: string,
  ): Promise<number | Error> {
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
    const literal = await fetchThrough(createAddressGuard(), "127.0.0.1");
    expect(literal).toBeInstanceOf(FundusError);
    const named = await fetchThrough(createAddressGuard(), "localhost");
    expect(named).toBeInstanceOf(FundusError);
  });

  it("connects when the address is allowed", async () => {
    const local = createAddressGuard({ allowLoopback: true });
    expect(await fetchThrough(local, "127.0.0.1")).toBe(200);
    expect(await fetchThrough(local, "localhost")).toBe(200);
    expect(local.isForbidden("169.254.169.254")).toBe(true);
  });

  it("refuses the product's addresses even with loopback allowed", async () => {
    const local = createAddressGuard({ allowLoopback: true, forbidden: ["127.0.0.1"] });
    expect(await fetchThrough(local, "127.0.0.1")).toBeInstanceOf(FundusError);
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
    const guard = createProtectedAddressGuard({ protectedHosts: ["10.20.30.40", "localhost"] });
    const current = await guard.current();
    expect(current.isForbidden("10.20.30.40")).toBe(true);
    expect(current.isForbidden("10.20.30.41")).toBe(false);
    expect(guard.protectedAddresses()).toContain("10.20.30.40");
    expect(await guard.current()).toBe(current);
    guard.close();
  });

  it("fails while a protected host was never resolved", async () => {
    const failed: string[] = [];
    const guard = createProtectedAddressGuard({
      protectedHosts: ["no-such-host.invalid"],
      onResolveFailed: (host) => failed.push(host),
    });
    await expect(guard.current()).rejects.toMatchObject({ code: "outbound_guard_unavailable" });
    expect(failed).toEqual(["no-such-host.invalid"]);
    guard.close();
  });

  it("stops waiting for the first resolution when the caller aborts", async () => {
    const guard = createProtectedAddressGuard({ protectedHosts: ["no-such-host.invalid"] });
    const controller = new AbortController();
    controller.abort(new Error("cancelled"));
    await expect(guard.current(controller.signal)).rejects.toThrow("cancelled");
    guard.close();
  });

  it("allows protected addresses on loopback only with allowLoopback", async () => {
    const guard = createProtectedAddressGuard({
      protectedHosts: ["127.0.0.1", "10.0.0.7"],
      allowLoopback: true,
    });
    const current = await guard.current();
    expect(guard.protectedAddresses()).toEqual(["10.0.0.7"]);
    expect(current.isForbidden("127.0.0.1")).toBe(false);
    expect(current.isForbidden("169.254.169.254")).toBe(true);
    guard.close();
  });
});
