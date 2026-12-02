import { createServer, get, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { FundusError } from "@funduslabs/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { alwaysForbiddenNetworks, createAddressGuard, resolveHostAddresses } from "./index.ts";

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
    const literal = await fetchThrough(guard(), "127.0.0.1");
    expect(literal).toBeInstanceOf(FundusError);
    const named = await fetchThrough(guard(), "localhost");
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

  /** A guard with the defaults. */
  function guard(): ReturnType<typeof createAddressGuard> {
    return createAddressGuard();
  }
});

describe("resolveHostAddresses", () => {
  it("resolves host names and keeps IP literals", async () => {
    const addresses = await resolveHostAddresses(["localhost", "10.0.0.9", "[fd12::1]"]);
    expect(addresses).toContain("10.0.0.9");
    expect(addresses).toContain("fd12::1");
    expect(addresses.some((address) => address === "127.0.0.1" || address === "::1")).toBe(true);
  });
});
