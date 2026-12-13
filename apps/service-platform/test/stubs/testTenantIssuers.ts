/** The address of every tenant the harness created, by `tenantId`. */
const hosts = new Map<string, string>();

/** Remembers the address of a tenant the harness created, as the platform stored it. */
export function rememberTenantHost(tenantId: string, host: string): void {
  hosts.set(tenantId, host);
}

/**
 * The issuer of a tenant as a product finds it out: `https://<tenant-host>/`,
 * over HTTP in the tests; `undefined` for a tenant the harness did not create.
 */
export function testTenantIssuerOf(tenantId: string): string | undefined {
  const host = hosts.get(tenantId);
  return host === undefined ? undefined : `http://${host}/`;
}
