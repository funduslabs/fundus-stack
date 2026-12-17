import { isForbiddenAddress } from "@fundusstack/events-server";
import { createAddressGuard } from "@fundusstack/server";
import { isIP } from "node:net";
import type { PlatformConfig } from "../config/interfaces/PlatformConfig.ts";

/** What no installation reaches: loopback, link-local and metadata addresses. */
const ALWAYS_REFUSED = createAddressGuard();

/**
 * What is wrong with the host of a URL that a tenant entered (a webhook
 * endpoint, a customer service, a customer module), or `undefined` when it
 * may be stored. Only an IP literal is checked here; a host name is checked
 * on the address it resolves to when a connection is made (DNS rebinding).
 * A URL the gateway reaches (`throughGateway`: customer services and
 * modules always, webhook endpoints with `platform.wayOut`) is refused only
 * for what no installation reaches, for the gateway's guard knows the
 * networks of the installation and refuses them when it connects. Any other
 * URL is refused at private addresses too, but for
 * `webhooks.allowedPrivateAddresses`.
 */
export function tenantUrlHostProblemOf(
  config: PlatformConfig,
  input: { readonly url: URL; readonly throughGateway: boolean },
): string | undefined {
  const host = input.url.hostname.replace(/^\[(.*)\]$/u, "$1");
  if (input.throughGateway) {
    return ALWAYS_REFUSED.isOk && !ALWAYS_REFUSED.value.checkHostAllowed(host).isOk
      ? "The URL names a loopback, link-local or metadata address."
      : undefined;
  }
  return isIP(host) !== 0 &&
    isForbiddenAddress({ address: host, allowed: config.webhooks.allowedPrivateAddresses })
    ? "The URL names a private, loopback or link-local address."
    : undefined;
}
