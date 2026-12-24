import { hostnameOf } from "./hostnameOf.ts";

/**
 * Whether an address is one the installation reserves for its own hosts
 * (`platform.reservedHosts`, `platform.serviceAddresses`): its host name,
 * without the port, is that of a service address, a listed full host name, or a listed label followed by the host name of one of the
 * base domains, that of the customers (`baseDomain`) and that of the demos
 * (`demos.baseDomain`). Without a base domain, labels reserve nothing.
 *
 * @param input - The reserved hosts, the service addresses, the base domains of the installation and the address (`host` or `host:port`).
 * @returns Whether no tenant may have the address.
 */
export function isReservedHost(input: {
  readonly reservedHosts: readonly string[];
  readonly serviceAddresses: readonly { readonly host: string }[];
  readonly baseDomains: readonly (string | undefined)[];
  readonly address: string;
}): boolean {
  const hostname = hostnameOf(input.address).toLowerCase();
  const baseHostnames = input.baseDomains.filter((domain) => domain !== undefined).map(hostnameOf);
  if (input.serviceAddresses.some(({ host }) => hostnameOf(host) === hostname)) return true;
  return input.reservedHosts.some((reserved) =>
    reserved.includes(".")
      ? reserved === hostname
      : baseHostnames.some((baseHostname) => `${reserved}.${baseHostname}` === hostname),
  );
}
