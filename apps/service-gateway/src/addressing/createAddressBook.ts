import { FundusError } from "@fundusstack/platform-sdk/core";
import type { IRequestFields } from "@fundusstack/server-sdk/http";
import { addressSchema } from "./schemas/addressSchema.ts";
import type { IGatewayConfig } from "../config/interfaces/IGatewayConfig.ts";
import { forwardRequest } from "../forwarding/forwardRequest.ts";
import type { IInternalTransport } from "../transport/interfaces/IInternalTransport.ts";
import type { IAddress } from "./interfaces/IAddress.ts";
import type { IAddressBook } from "./interfaces/IAddressBook.ts";
import type { IAddressBookContext } from "./interfaces/IAddressBookContext.ts";

/** How many hosts the cache holds at most; it starts over when it is full, so made-up hosts cannot fill memory. */
const MAX_ENTRIES = 10_000;

/**
 * The addresses of the installation (note "Tenancy", Addressing): the
 * gateway asks `service-platform` what the `Host` of a request is
 * (`X-Fundus-Lookup: address` with `X-Fundus-Admission: 1`, no credential and
 * no other header of the client, so none can make the lookup fail)
 * and keeps the answer for `durations.tenantCache` in the memory of this
 * replica, also the answer that a host is no address. A suspension or a new
 * address therefore reaches the gateway within that time; the platform
 * decides on every request anyway. An answer of the platform other than `200` and `404` is not
 * kept and is `502`.
 *
 * @param input - The configuration with the address of the platform and the cache duration, and the transport to it.
 * @returns The lookup of the address of a request, `undefined` for a host that is none.
 */
export function createAddressBook(input: {
  readonly config: IGatewayConfig;
  readonly transport: IInternalTransport;
}): IAddressBook {
  const context: IAddressBookContext = { ...input, entries: new Map() };
  return { addressOf: (fields) => addressOf(context, fields) };
}

/** What the host of the request is: the kept answer while it lasts, else the platform's, which is kept. */
async function addressOf(
  context: IAddressBookContext,
  fields: IRequestFields,
): Promise<IAddress | undefined> {
  const lifetimeMs = context.config.durations.tenantCache;
  const host = fields.url.host.toLowerCase();
  const entry = context.entries.get(host);
  if (entry !== undefined && entry.endsAt > Date.now()) return entry.address;
  const address = await lookUp(context, fields);
  if (lifetimeMs > 0) {
    if (context.entries.size >= MAX_ENTRIES) context.entries.clear();
    context.entries.set(host, { address, endsAt: Date.now() + lifetimeMs });
  }
  return address;
}

/** Asks `service-platform` what the host of the request is; `502` for any answer but `200` and `404`. */
async function lookUp(context: IAddressBookContext, fields: IRequestFields): Promise<IAddress | undefined> {
  const answer = await forwardRequest({
    fields,
    durations: context.config.durations,
    transport: context.transport,
    base: context.config.platformUrl,
    path: "/",
    service: "service-platform",
    method: "GET",
    headers: { "x-fundus-lookup": "address", "x-fundus-admission": "1" },
    withhold: new Set([...fields.request.headers.keys()].filter((name) => name !== "host")),
  });
  if (answer.status === 404) {
    await answer.body?.cancel();
    return undefined;
  }
  const parsed = answer.status === 200 ? addressSchema.safeParse(await answer.json()) : undefined;
  if (parsed?.success !== true) {
    await answer.body?.cancel().catch(() => {});
    throw new FundusError("bad_gateway", "service-platform cannot be reached.", { status: 502 });
  }
  return parsed.data;
}
