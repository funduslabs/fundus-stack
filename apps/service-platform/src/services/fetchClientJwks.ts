import { request as httpRequest, type IncomingMessage } from "node:http";
import { request as httpsRequest } from "node:https";
import { lookup, type LookupAddress } from "node:dns";
import { isIP, type LookupFunction } from "node:net";
import { attempt, attemptSync, err, type IResult, ok } from "@fundusstack/core";
import { isForbiddenAddress } from "@fundusstack/events-server";
import type { RequestError } from "@fundusstack/server";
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
 * @returns The keys, or why they cannot be fetched.
 */
export async function fetchClientJwks(
  input: FetchClientJwksInput,
): Promise<IResult<ClientJwks, RequestError>> {
  const url = new URL(input.url);
  const allowed = input.allowedPrivateAddresses;
  const host = url.hostname.replace(/^\[(.*)\]$/u, "$1");
  if (isIP(host) !== 0 && isForbiddenAddress({ address: host, allowed })) {
    return failure("The address of the jwks_uri is not allowed.");
  }
  const send = url.protocol === "https:" ? httpsRequest : httpRequest;
  const response = await attempt(
    () =>
      new Promise<IncomingMessage>((resolve, reject) => {
        const options = {
          agent: false,
          lookup: guardedLookup(allowed),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        };
        send(url, options, resolve).on("error", reject).end();
      }),
  );
  if (!response.isOk) return failure("The jwks_uri cannot be reached.", response.error);
  const body = await readLimited(response.value);
  if (!body.isOk) return body;
  const parsed = attemptSync<unknown>(() => JSON.parse(body.value));
  const jwks = parsed.isOk ? clientJwksSchema.safeParse(parsed.value) : undefined;
  if (jwks?.success !== true) return failure("The jwks_uri answered no key set.", jwks?.error);
  return ok(jwks.data);
}

/** The body of a `200` answer of at most `MAX_BYTES`. */
async function readLimited(response: IncomingMessage): Promise<IResult<string, RequestError>> {
  if (response.statusCode !== 200) {
    response.destroy();
    return failure(`The jwks_uri answered ${response.statusCode}.`);
  }
  const chunks: Buffer[] = [];
  let size = 0;
  const read = await attempt(async () => {
    for await (const chunk of response) {
      const buffer = Buffer.from(chunk);
      size += buffer.length;
      if (size > MAX_BYTES) return response.destroy();
      chunks.push(buffer);
    }
    return undefined;
  });
  if (!read.isOk) return failure("The jwks_uri answer cannot be read.", read.error);
  if (size > MAX_BYTES) return failure("The jwks_uri answered too much.");
  return ok(Buffer.concat(chunks).toString("utf8"));
}

/** Why the keys cannot be used: `500` `internal`, which a client authentication turns into `invalid_client`. */
function failure(detail: string, cause?: unknown): IResult<never, RequestError> {
  return err({ code: "internal", detail, cause });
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
