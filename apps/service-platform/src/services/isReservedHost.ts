/**
 * Whether an address is one the installation reserves for its own hosts
 * (`platform.reservedHosts`): its host name, without the port, is a listed
 * full host name, or a listed label followed by the host name of `baseDomain`.
 * Without `baseDomain`, labels reserve nothing.
 *
 * @param input - The reserved hosts, the base domain and the address (`host` or `host:port`).
 * @returns Whether no tenant may have the address.
 */
export function isReservedHost(input: {
  readonly reservedHosts: readonly string[];
  readonly baseDomain: string | undefined;
  readonly address: string;
}): boolean {
  const hostname = hostnameOf(input.address).toLowerCase();
  const baseHostname = input.baseDomain === undefined ? undefined : hostnameOf(input.baseDomain);
  return input.reservedHosts.some((reserved) =>
    reserved.includes(".")
      ? reserved === hostname
      : baseHostname !== undefined && `${reserved}.${baseHostname}` === hostname,
  );
}

/** The host name of an address, without its port. */
function hostnameOf(address: string): string {
  return address.split(":")[0] ?? address;
}
