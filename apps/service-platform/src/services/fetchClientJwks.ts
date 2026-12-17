import { request as httpRequest, type IncomingMessage } from "node:http";
import { request as httpsRequest } from "node:https";
import { lookup, type LookupAddress } from "node:dns";
import { isIP, type LookupFunction } from "node:net";
import { isForbiddenAddress } from "@fundusstack/events-server";
import { clientJwksSchema } from "../schemas/clientJwksSchema.ts";
import type { ClientJwks } from "../interfaces/ClientJwks.ts";
import type { FetchClientJwksInput } from "../interfaces/FetchClientJwksInput.ts";

/** Longest a key server may take. */
const TIMEOUT_MS = 5000;

/** Largest key document read. */
const MAX_BYTES = 65_536;

/**
 * Fetches the keys behind a `jwks_uri` with protection against server-side
 * request forgery: forbidden addresses are refused on the address dialled,
 * redirects are not followed, and time and size are limited.
 *
 * @param input - The URL and the addresses allowed although private.
 * @returns The keys. Fails when they cannot be fetched.
 */
export async function fetchClientJwks(input: FetchClientJwksInput): Promise<ClientJwks> {
  const url = new URL(input.url);
  const allowed = input.allowedPrivateAddresses;
  const host = url.hostname.replace(/^\[(.*)\]$/u, "$1");
  if (isIP(host) !== 0 && isForbiddenAddress({ address: host, allowed })) {
    throw new Error("The address of the jwks_uri is not allowed.");
  }
  const send = url.protocol === "https:" ? httpsRequest : httpRequest;
  const response = await new Promise<IncomingMessage>((resolve, reject) => {
    const options = { agent: false, lookup: guardedLookup(allowed), signal: AbortSignal.timeout(TIMEOUT_MS) };
    send(url, options, resolve).on("error", reject).end();
  });
  return clientJwksSchema.parse(JSON.parse(await readLimited(response)));
}

/** The body of a `200` answer of at most `MAX_BYTES`. */
async function readLimited(response: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  if (response.statusCode !== 200) {
    response.destroy();
    throw new Error(`The jwks_uri answered ${response.statusCode}.`);
  }
  for await (const chunk of response) {
    const buffer = Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_BYTES) throw new Error("The jwks_uri answered too much.");
    chunks.push(buffer);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** A DNS lookup that fails when any address of the host is forbidden. */
function guardedLookup(allowed: readonly string[]): LookupFunction {
  return (hostname, options, callback) => {
    lookup(hostname, { ...options, all: true }, (error, addresses: LookupAddress[]) => {
      if (error !== null) return callback(error, "", 0);
      const [first] = addresses;
      const isRefused = addresses.some((entry) => isForbiddenAddress({ address: entry.address, allowed }));
      if (first === undefined || isRefused) return callback(new Error(`${hostname} is not allowed.`), "", 0);
      if (options.all === true) return callback(null, addresses, 0);
      return callback(null, first.address, first.family);
    });
  };
}
