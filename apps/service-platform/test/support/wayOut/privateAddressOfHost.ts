import { ok } from "node:assert/strict";
import { networkInterfaces } from "node:os";

/** The private IPv4 addresses of RFC 1918. */
const PRIVATE = /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/u;

/**
 * A private address of this machine other than loopback: what a system of a
 * customer's own network looks like to the way out. A machine without one
 * cannot run these scenarios.
 *
 * @returns The address.
 */
export function privateAddressOfHost(): string {
  const address = Object.values(networkInterfaces())
    .flatMap((entries) => entries ?? [])
    .find((entry) => entry.family === "IPv4" && !entry.internal && PRIVATE.test(entry.address))?.address;
  ok(address, "This machine has no private IPv4 address besides loopback.");
  return address;
}
