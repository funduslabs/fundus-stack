import { attempt } from "@fundusstack/core";
import type { IRequestFields } from "@fundusstack/server";
import { isIP } from "node:net";
import type { IServiceAddress } from "../../../addressing/interfaces/IServiceAddress.ts";
import { useAddressBook } from "../../../clients/useAddressBook.ts";
import { OWN_PATHS } from "../../../forwarding/OWN_PATHS.ts";

/**
 * The address of a service (`platform.serviceAddresses`) a request came to.
 * The gateway's own health checks and version must answer while
 * `service-platform` does not: probes ask for them at an IP address or
 * `localhost`, which is never looked up, and at another host a failed lookup
 * leaves them to the gateway.
 *
 * @param input - The request fields and the parsed path.
 * @returns The address, or `undefined` for every other host; throws `502` when the host cannot be looked up.
 */
export async function requestedServiceAddress(input: {
  readonly fields: IRequestFields;
  readonly path: string;
}): Promise<IServiceAddress | undefined> {
  const { fields } = input;
  const isOwnPath = OWN_PATHS.includes(input.path);
  if (isOwnPath && isLocalName(fields.url.hostname)) return undefined;
  const lookup = await attempt(() => useAddressBook().addressOf(fields));
  if (!lookup.isOk) {
    if (isOwnPath) return undefined;
    throw lookup.error;
  }
  return lookup.value?.address === "service" ? lookup.value : undefined;
}

/** An IP address, in brackets for IPv6, or `localhost`: how probes name the gateway. */
function isLocalName(hostname: string): boolean {
  return hostname === "localhost" || isIP(hostname.replace(/^\[(.*)\]$/u, "$1")) !== 0;
}
