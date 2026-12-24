/**
 * Whether an address is one label below a domain (`acme.<domain>`), with the
 * same port: neither the domain itself, nor a deeper level, nor a host name
 * that only ends alike.
 *
 * @param address - The address, `host` or `host:port`.
 * @param domain - The domain, `host` or `host:port`.
 * @returns Whether the address lies directly below the domain.
 */
export function isLabelOfDomain(address: string, domain: string): boolean {
  const [label, ...parent] = address.split(".");
  return label !== "" && parent.join(".") === domain;
}
