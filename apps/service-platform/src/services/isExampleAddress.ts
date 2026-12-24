/** The domains nobody can receive mail at, because RFC 2606 reserves them for examples; their subdomains too. */
const EXAMPLE_DOMAINS = ["example", "example.com", "example.net", "example.org"] as const;

/**
 * Whether a mail address is at a domain that RFC 2606 reserves for examples
 * (`example.com`, `example.net`, `example.org`, the top-level domain
 * `example`, and everything below them): an invented address that belongs to
 * no real person.
 *
 * @param email - The mail address, in any case.
 * @returns Whether the address is invented.
 */
export function isExampleAddress(email: string): boolean {
  const domain = email.slice(email.lastIndexOf("@") + 1).toLowerCase();
  return EXAMPLE_DOMAINS.some((example) => domain === example || domain.endsWith(`.${example}`));
}
