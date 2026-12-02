import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import { Agent as HttpAgent } from "node:http";
import { Agent as HttpsAgent } from "node:https";
import { BlockList, isIP, isIPv4, type LookupFunction } from "node:net";
import { alwaysForbiddenNetworks } from "./alwaysForbiddenNetworks.ts";
import { embeddedIpv4Of } from "./embeddedIpv4Of.ts";
import { hextetsOf } from "./hextetsOf.ts";
import { forbiddenAddressError } from "./forbiddenAddressError.ts";
import type { AddressGuard } from "./interfaces/AddressGuard.ts";
import type { AddressGuardInput } from "./interfaces/AddressGuardInput.ts";
import type { CheckedAgentInput } from "./interfaces/CheckedAgentInput.ts";

/** The loopback entries of `alwaysForbiddenNetworks`. */
const LOOPBACK = new Set(["127.0.0.0/8", "::1/128"]);

/**
 * Guards a service's outbound connections against server-side request
 * forgery: `alwaysForbiddenNetworks` and the product's `forbidden`
 * addresses are refused on the exact address dialled, so a host name that
 * resolves differently between a check and the connection (DNS rebinding)
 * cannot slip through. Fails on an entry that is no address or network.
 */
export function createAddressGuard(input: AddressGuardInput = {}): AddressGuard {
  const blockList = new BlockList();
  const fixed = alwaysForbiddenNetworks.filter(
    (entry) => !(input.allowLoopback === true && LOOPBACK.has(entry)),
  );
  const nat64Prefixes = (input.nat64Prefixes ?? []).map((prefix) => nat64PrefixOf(prefix));
  for (const entry of [...fixed, ...(input.forbidden ?? [])]) addEntry(blockList, entry, nat64Prefixes);

  const isForbidden = (address: string): boolean => {
    // Brackets of a URL host and the zone of a link-local address (`fe80::1%eth0`) are not part of it.
    const plain = address.replace(/^\[(.*)\]$/u, "$1").split("%")[0] ?? "";
    if (isIPv4(plain)) return blockList.check(plain, "ipv4");
    if (isIP(plain) !== 6) return true;
    const embedded = embeddedIpv4Of(plain, nat64Prefixes);
    return blockList.check(plain, "ipv6") || (embedded !== undefined && blockList.check(embedded, "ipv4"));
  };

  const assertHostAllowed = (hostname: string): void => {
    const host = hostname.replace(/^\[(.*)\]$/u, "$1");
    if (isIP(host) !== 0 && isForbidden(host)) throw forbiddenAddressError(host);
  };

  const lookup: LookupFunction = (hostname, options, callback) => {
    dnsLookup(hostname, { ...options, all: true }, (error, addresses: LookupAddress[]) => {
      if (error !== null) return callback(error, "", 0);
      const allowed = addresses.filter((entry) => !isForbidden(entry.address));
      const [first] = allowed;
      if (first === undefined) return callback(forbiddenAddressError(hostname), "", 0);
      if (options.all === true) return callback(null, allowed as never, 0);
      return callback(null, first.address, first.family);
    });
  };

  const createAgent = ({ protocol, ...options }: CheckedAgentInput): HttpAgent => {
    const agent =
      protocol === "https:" ? new HttpsAgent({ ...options, lookup }) : new HttpAgent({ ...options, lookup });
    const connect = agent.createConnection.bind(agent);
    agent.createConnection = (connectOptions, callback) => {
      try {
        assertHostAllowed(connectOptions.host ?? "localhost");
      } catch (error) {
        process.nextTick(() => callback?.(error as Error, undefined as never));
        return undefined;
      }
      return connect(connectOptions, callback);
    };
    return agent;
  };

  return { isForbidden, assertHostAllowed, lookup, createAgent };
}

/** The first 96 bits of a `/96` NAT64 prefix as hextets; fails on anything else. */
function nat64PrefixOf(prefix: string): number[] {
  const [address = "", bits] = prefix.split("/");
  if (isIP(address) !== 6 || bits !== "96") throw new RangeError(`${prefix} is no IPv6 /96 prefix.`);
  return hextetsOf(address).slice(0, 6);
}

/**
 * Adds one address or network (`10.0.0.0/8`) to the block list. An IPv6
 * address that carries an IPv4 address (`64:ff9b::a00:5`) refuses that
 * IPv4 address as well, so the host stays refused in either family.
 */
function addEntry(blockList: BlockList, entry: string, nat64Prefixes: readonly (readonly number[])[]): void {
  const [address = "", prefix] = entry.split("/");
  const type = isIP(address) === 4 ? "ipv4" : isIP(address) === 6 ? "ipv6" : undefined;
  const bits = prefix === undefined ? undefined : Number(prefix);
  const maxBits = type === "ipv4" ? 32 : 128;
  if (
    type === undefined ||
    (bits !== undefined && !(Number.isInteger(bits) && bits >= 0 && bits <= maxBits))
  ) {
    throw new RangeError(`${entry} is no IP address or network.`);
  }
  if (bits === undefined) blockList.addAddress(address, type);
  else blockList.addSubnet(address, bits, type);
  const embedded =
    type === "ipv6" && (bits ?? 128) === 128 ? embeddedIpv4Of(address, nat64Prefixes) : undefined;
  if (embedded !== undefined) blockList.addAddress(embedded, "ipv4");
}
