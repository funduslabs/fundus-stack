import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import { Agent as HttpAgent } from "node:http";
import { Agent as HttpsAgent } from "node:https";
import { BlockList, isIP, isIPv4, type LookupFunction } from "node:net";
import { err, type IError, type IResult, ok } from "@fundusstack/core";
import { ALWAYS_FORBIDDEN_NETWORKS } from "../constants/ALWAYS_FORBIDDEN_NETWORKS.ts";
import { embeddedIpv4Of } from "./embeddedIpv4Of.ts";
import { hextetsOf } from "./hextetsOf.ts";
import { forbiddenAddressError } from "../errors/forbiddenAddressError.ts";
import type { IAddressGuard } from "../interfaces/IAddressGuard.ts";
import type { ICreateAddressGuardArgs } from "../interfaces/ICreateAddressGuardArgs.ts";
import type { IRequestError } from "../../../interfaces/IRequestError.ts";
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
  const blockList = new BlockList();
  const fixed = ALWAYS_FORBIDDEN_NETWORKS.filter(
    (entry) => !(input.isLoopbackAllowed === true && LOOPBACK.includes(entry)),
  );
  const nat64Prefixes: number[][] = [];
  for (const prefix of input.nat64Prefixes ?? []) {
    const hextets = nat64PrefixOf(prefix);
    if (hextets === undefined)
      return err({ code: "invalid_config", detail: `${prefix} is no IPv6 /96 prefix.` });
    nat64Prefixes.push(hextets);
  }
  const entries = [...fixed, ...(input.forbidden ?? [])];
  const invalidEntry = entries.find((entry) => !addEntry(blockList, entry, nat64Prefixes));
  if (invalidEntry !== undefined) {
    return err({ code: "invalid_config", detail: `${invalidEntry} is no IP address or network.` });
  }

  const isForbidden = (address: string): boolean => {
    // Brackets of a URL host and the zone of a link-local address (`fe80::1%eth0`) are not part of it.
    const plain = address.replace(/^\[(.*)\]$/u, "$1").split("%")[0] ?? "";
    if (isIPv4(plain)) return blockList.check(plain, "ipv4");
    if (isIP(plain) !== 6) return true;
    const embedded = embeddedIpv4Of(plain, nat64Prefixes);
    return blockList.check(plain, "ipv6") || (embedded !== undefined && blockList.check(embedded, "ipv4"));
  };

  const checkHostAllowed = (hostname: string): IResult<void, IRequestError> => {
    const host = hostname.replace(/^\[(.*)\]$/u, "$1");
    return isIP(host) !== 0 && isForbidden(host) ? err(forbiddenAddressError(host)) : ok(undefined);
  };

  const lookup: LookupFunction = (hostname, options, callback) => {
    dnsLookup(hostname, { ...options, all: true }, (error, addresses: readonly LookupAddress[]) => {
      if (error !== null) return callback(error, "", 0);
      const allowed = addresses.filter((entry) => !isForbidden(entry.address));
      const [first] = allowed;
      if (first === undefined) return callback(toConnectionError(forbiddenAddressError(hostname)), "", 0);
      if (options.all === true) return callback(null, allowed, 0);
      return callback(null, first.address, first.family);
    });
  };

  const guardAgent = <TAgent extends HttpAgent>(agent: TAgent): TAgent => {
    const connect = agent.createConnection.bind(agent);
    agent.createConnection = (connectOptions, callback) => {
      const allowed = checkHostAllowed(connectOptions.host ?? "localhost");
      // The guard's lookup wins over one of the agent or the request.
      if (allowed.isOk) return connect({ ...connectOptions, lookup }, callback);
      process.nextTick(() => callback?.(toConnectionError(allowed.error), undefined as never));
      return undefined;
    };
    return agent;
  };

  const createAgent = ({ protocol, ...options }: ICreateAgentArgs): HttpAgent =>
    guardAgent(
      protocol === "https:" ? new HttpsAgent({ ...options, lookup }) : new HttpAgent({ ...options, lookup }),
    );

  return ok({ isForbidden, checkHostAllowed, lookup, createAgent, guardAgent });
}

/** The first 96 bits of a `/96` NAT64 prefix as hextets; `undefined` for anything else. */
function nat64PrefixOf(prefix: string): number[] | undefined {
  const [address = "", bits] = prefix.split("/");
  if (isIP(address) !== 6 || bits !== "96") return undefined;
  return hextetsOf(address).slice(0, 6);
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
  const [address = "", prefix] = entry.split("/");
  const type = isIP(address) === 4 ? "ipv4" : isIP(address) === 6 ? "ipv6" : undefined;
  const bits = prefix === undefined ? undefined : Number(prefix);
  const maxBits = type === "ipv4" ? 32 : 128;
  if (
    type === undefined ||
    (bits !== undefined && !(Number.isInteger(bits) && bits >= 0 && bits <= maxBits))
  ) {
    return false;
  }
  if (bits === undefined) blockList.addAddress(address, type);
  else blockList.addSubnet(address, bits, type);
  const embedded =
    type === "ipv6" && (bits ?? 128) === 128 ? embeddedIpv4Of(address, nat64Prefixes) : undefined;
  if (embedded !== undefined) blockList.addAddress(embedded, "ipv4");
  return true;
}
