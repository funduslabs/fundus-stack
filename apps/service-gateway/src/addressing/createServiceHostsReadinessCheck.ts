import type { IReadinessCheck } from "@fundusstack/server-sdk/http";
import type { IServiceHosts } from "./interfaces/IServiceHosts.ts";

/**
 * Readiness of the addresses of single services: the gateway takes no
 * traffic before it knows them, so a ready gateway never answers one as if
 * it were another host. Once known they stay known.
 *
 * @param hosts - The addresses.
 * @returns The check `service-platform:service-addresses`.
 */
export function createServiceHostsReadinessCheck(hosts: IServiceHosts): IReadinessCheck {
  return { name: "service-platform:service-addresses", check: () => hosts.ensureKnown() };
}
