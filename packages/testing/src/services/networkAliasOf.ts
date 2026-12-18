/** Longest label of a host name (RFC 1035). */
const MAX_LABEL_LENGTH = 63;

/**
 * The name under which a container of the test run is reached on its
 * network: the given name in lower case, every other character than
 * letters, digits and `-` replaced by `-`.
 */
export function networkAliasOf(name: string): string {
  return name
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]/gu, "-")
    .slice(0, MAX_LABEL_LENGTH);
}
