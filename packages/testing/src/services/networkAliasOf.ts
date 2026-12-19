/** Longest label of a host name (RFC 1035). */
const MAX_LABEL_LENGTH = 63;

/**
 * The name under which a container of the test run is reached on its
 * network: the given name in lower case, every other character than
 * letters, digits and `-` replaced by `-`.
 *
 * @param name - The name the test run gives the container.
 * @returns The alias, cut to the 63 characters of one host name label.
 */
export function networkAliasOf(name: string): string {
  return name
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]/gu, "-")
    .slice(0, MAX_LABEL_LENGTH);
}
