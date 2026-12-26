import { createAddressGuard } from "@fundusstack/server-sdk/http";

/**
 * What is wrong with the host of a URL that a tenant entered (a webhook
 * endpoint, a customer service, a customer module), or `undefined` when it
 * may be stored. The gateway reaches every such URL and refuses the
 * networks of the installation on the address it connects to, so only an IP
 * literal that no installation reaches is refused here: loopback,
 * link-local and metadata addresses. A host name is checked by the gateway
 * when it connects (DNS rebinding).
 *
 * @param url - The URL the tenant entered.
 * @returns The reason the host is refused, or `undefined`.
 */
export function tenantUrlHostProblemOf(url: URL): string | undefined {
  const host = url.hostname.replace(/^\[(.*)\]$/u, "$1");
  const alwaysRefused = createAddressGuard();
  return alwaysRefused.isOk && !alwaysRefused.value.checkHostAllowed(host).isOk
    ? "The URL names a loopback, link-local or metadata address."
    : undefined;
}
