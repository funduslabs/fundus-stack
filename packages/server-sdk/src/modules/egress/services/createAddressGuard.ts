import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import { type ClientRequestArgs, Agent as HttpAgent } from "node:http";
import { Agent as HttpsAgent } from "node:https";
import { BlockList, isIP, isIPv4, type LookupFunction } from "node:net";
import type { Duplex } from "node:stream";
import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { ALWAYS_FORBIDDEN_NETWORKS } from "../constants/ALWAYS_FORBIDDEN_NETWORKS.ts";
import { embeddedIpv4Of } from "../../http/services/embeddedIpv4Of.ts";
import { hextetsOf } from "../../http/services/hextetsOf.ts";
import { forbiddenAddressError } from "../errors/forbiddenAddressError.ts";
import type { IAddressGuard } from "../interfaces/IAddressGuard.ts";
import type { ICreateAddressGuardArgs } from "../interfaces/ICreateAddressGuardArgs.ts";
import type { IRequestError } from "../../http/interfaces/IRequestError.ts";
import type { ICreateAgentArgs } from "../interfaces/ICreateAgentArgs.ts";
import { toConnectionError } from "../errors/toConnectionError.ts";

/** The loopback entries of `alwaysForbiddenNetworks`. */
const LOOPBACK: readonly string[] = ["127.0.0.0/8", "::1/128"] as const;

/**
 * Guards a service's outbound connections against server-side request
 * forgery: `alwaysForbiddenNetworks` and the product's `forbidden`
 * addresses are refused on the exact address dialled, so a host name that
 * resolves differently between a check and the connection (DNS rebinding)
 * cannot slip through.
 *
 * @param input - The product's forbidden addresses, NAT64 prefixes and whether loopback is allowed.
 * @returns The guard, or `invalid_config` for an entry that is no address or
 *   network, or a NAT64 prefix that is no IPv6 `/96` prefix.
 */
export function createAddressGuard(
  input: ICreateAddressGuardArgs = {},
): IResult<IAddressGuard, IError<"invalid_config">> {
  const nat64Prefixes = nat64PrefixesOf(input.nat64Prefixes ?? []);
  if (!nat64Prefixes.isOk) return nat64Prefixes;
  const fixed = ALWAYS_FORBIDDEN_NETWORKS.filter(
    (entry) => !(input.isLoopbackAllowed === true && LOOPBACK.includes(entry)),
  );
  const blockList = blockListOf([...fixed, ...(input.forbidden ?? [])], nat64Prefixes.value);
  if (!blockList.isOk) return blockList;
  const isForbidden = forbiddenCheckOf(blockList.value, nat64Prefixes.value);
  const checkHostAllowed = (hostname: string): IResult<void, IRequestError> => {
    const host = hostname.replace(/^\[(.*)\]$/u, "$1");
    return isIP(host) !== 0 && isForbidden(host) ? err(forbiddenAddressError(host)) : ok(undefined);
  };
  const lookup = guardedLookupOf(isForbidden);
  const guardAgent = <TAgent extends HttpAgent>(agent: TAgent): TAgent =>
    guardAgentWith(agent, checkHostAllowed, lookup);
  const createAgent = ({ protocol, ...options }: ICreateAgentArgs): HttpAgent =>
    guardAgent(
      protocol === "https:" ? new HttpsAgent({ ...options, lookup }) : new HttpAgent({ ...options, lookup }),
    );
  return ok({ isForbidden, checkHostAllowed, lookup, createAgent, guardAgent });
}

/** The NAT64 prefixes as hextets, or `invalid_config` for one that is no IPv6 `/96` prefix. */
function nat64PrefixesOf(prefixes: readonly string[]): IResult<number[][], IError<"invalid_config">> {
  const hextets: number[][] = [];
  for (const prefix of prefixes) {
    const prefixHextets = nat64PrefixOf(prefix);
    if (prefixHextets === undefined)
      return err({ code: "invalid_config", detail: `${prefix} is no IPv6 /96 prefix.` });
    hextets.push(prefixHextets);
  }
  return ok(hextets);
}

/** The first 96 bits of a `/96` NAT64 prefix as hextets; `undefined` for anything else. */
function nat64PrefixOf(prefix: string): number[] | undefined {
  const [address = "", bits] = prefix.split("/");
  if (isIP(address) !== 6 || bits !== "96") return undefined;
  return hextetsOf(address).slice(0, 6);
}

/** The block list of the entries, or `invalid_config` for an entry that is no address or network. */
function blockListOf(
  entries: readonly string[],
  nat64Prefixes: readonly (readonly number[])[],
): IResult<BlockList, IError<"invalid_config">> {
  const blockList = new BlockList();
  const invalidEntry = entries.find((entry) => !addEntry(blockList, entry, nat64Prefixes));
  if (invalidEntry !== undefined) {
    return err({ code: "invalid_config", detail: `${invalidEntry} is no IP address or network.` });
  }
  return ok(blockList);
}

/**
 * Adds one address or network (`10.0.0.0/8`) to the block list. An IPv6
 * address that carries an IPv4 address (`64:ff9b::a00:5`) refuses that
 * IPv4 address as well, so the host stays refused in either family.
 * Returns `false` for an entry that is no address or network.
 */
function addEntry(
  blockList: BlockList,
  entry: string,
  nat64Prefixes: readonly (readonly number[])[],
): boolean {
  const network = networkOf(entry);
  if (network === undefined) return false;
  const { address, type, bits } = network;
  if (bits === undefined) blockList.addAddress(address, type);
  else blockList.addSubnet(address, bits, type);
  const embedded =
    type === "ipv6" && (bits ?? 128) === 128 ? embeddedIpv4Of(address, nat64Prefixes) : undefined;
  if (embedded !== undefined) blockList.addAddress(embedded, "ipv4");
  return true;
}

/** The address, family and prefix length of an address or network; `undefined` for anything else. */
function networkOf(
  entry: string,
): { readonly address: string; readonly type: "ipv4" | "ipv6"; readonly bits?: number } | undefined {
  const [address = "", prefix] = entry.split("/");
  const type = isIP(address) === 4 ? "ipv4" : isIP(address) === 6 ? "ipv6" : undefined;
  if (type === undefined) return undefined;
  if (prefix === undefined) return { address, type };
  const bits = Number(prefix);
  const maxBits = type === "ipv4" ? 32 : 128;
  return Number.isInteger(bits) && bits >= 0 && bits <= maxBits ? { address, type, bits } : undefined;
}

/** Whether an address is refused by the block list, also when it carries a refused IPv4 address. */
function forbiddenCheckOf(
  blockList: BlockList,
  nat64Prefixes: readonly (readonly number[])[],
): (address: string) => boolean {
  return (address) => {
    // Brackets of a URL host and the zone of a link-local address (`fe80::1%eth0`) are not part of it.
    const plain = address.replace(/^\[(.*)\]$/u, "$1").split("%")[0] ?? "";
    if (isIPv4(plain)) return blockList.check(plain, "ipv4");
    if (isIP(plain) !== 6) return true;
    const embedded = embeddedIpv4Of(plain, nat64Prefixes);
    return blockList.check(plain, "ipv6") || (embedded !== undefined && blockList.check(embedded, "ipv4"));
  };
}

/** A DNS lookup that leaves out the forbidden addresses, and fails when none is left. */
function guardedLookupOf(isForbidden: (address: string) => boolean): LookupFunction {
  return (hostname, options, callback) => {
    dnsLookup(hostname, { ...options, all: true }, (error, addresses: readonly LookupAddress[]) => {
      if (error !== null) return callback(error, "", 0);
      const allowed = addresses.filter((entry) => !isForbidden(entry.address));
      const [first] = allowed;
      if (first === undefined) return callback(toConnectionError(forbiddenAddressError(hostname)), "", 0);
      if (options.all === true) return callback(null, allowed, 0);
      return callback(null, first.address, first.family);
    });
  };
}

/** Lets an agent connect only to allowed hosts, and only through the guard's lookup. */
function guardAgentWith<TAgent extends HttpAgent>(
  agent: TAgent,
  checkHostAllowed: (hostname: string) => IResult<void, IRequestError>,
  lookup: LookupFunction,
): TAgent {
  const connect = agent.createConnection.bind(agent);
  // Node's agent ignores the stream of a callback that gets an error, so an error is passed alone.
  const createConnection = (
    connectOptions: ClientRequestArgs,
    callback?: (error: Error | null, stream?: Duplex) => void,
  ): ReturnType<HttpAgent["createConnection"]> => {
    const allowed = checkHostAllowed(connectOptions.host ?? "localhost");
    // The guard's lookup wins over one of the agent or the request.
    if (allowed.isOk) return connect({ ...connectOptions, lookup }, callback);
    process.nextTick(() => callback?.(toConnectionError(allowed.error)));
    return undefined;
  };
  // An agent can only be guarded by replacing its `createConnection`.
  return Object.assign(agent, { createConnection });
}
