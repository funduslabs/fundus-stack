import { FundusError } from "@fundusstack/core";
import type { IRequestFields } from "@fundusstack/server";
import { z } from "zod";
import type { GatewayConfig } from "../config/interfaces/GatewayConfig.ts";
import { forwardRequest } from "../forwarding/forwardRequest.ts";
import type { InternalTransport } from "../transport/interfaces/InternalTransport.ts";
import type { Address } from "./interfaces/Address.ts";
import type { AddressBook } from "./interfaces/AddressBook.ts";

/** How many hosts the cache holds at most; it starts over when it is full, so made-up hosts cannot fill memory. */
const MAX_ENTRIES = 10_000;

/** The answer of the platform's lookup `address`. */
const addressSchema = z.discriminatedUnion("address", [
  z.object({ address: z.literal("operator") }),
  z.object({ address: z.literal("tenant"), tenantId: z.string().min(1), isSuspended: z.boolean() }),
]);

/** One looked-up host. */
interface Entry {
  readonly address: Address | undefined;
  readonly endsAt: number;
}

/**
 * The addresses of the installation (note "Tenancy", Addressing): the
 * gateway asks `service-platform` what the `Host` of a request is
 * (`X-Fundus-Lookup: address` with `X-Fundus-Admission: 1`, no credential)
 * and keeps the answer for `durations.tenantCache` in the memory of this
 * replica, also the answer that a host is no address. A suspension or a new
 * address therefore reaches the gateway within that time; the platform
 * decides on every request anyway. An answer of the platform other than `200` and `404` is not
 * kept and is `502`.
 */
export function createAddressBook(input: {
  readonly config: GatewayConfig;
  readonly transport: InternalTransport;
}): AddressBook {
  const entries = new Map<string, Entry>();
  const lifetimeMs = input.config.durations.tenantCache;

  const lookUp = async (fields: IRequestFields): Promise<Address | undefined> => {
    const answer = await forwardRequest({
      fields,
      durations: input.config.durations,
      transport: input.transport,
      base: input.config.platformUrl,
      path: "/",
      service: "service-platform",
      method: "GET",
      headers: { "x-fundus-lookup": "address", "x-fundus-admission": "1" },
      withhold: new Set(["cookie", "authorization"]),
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
  };

  return {
    addressOf: async (fields) => {
      const host = fields.url.host.toLowerCase();
      const entry = entries.get(host);
      if (entry !== undefined && entry.endsAt > Date.now()) return entry.address;
      const address = await lookUp(fields);
      if (lifetimeMs > 0) {
        if (entries.size >= MAX_ENTRIES) entries.clear();
        entries.set(host, { address, endsAt: Date.now() + lifetimeMs });
      }
      return address;
    },
  };
}
