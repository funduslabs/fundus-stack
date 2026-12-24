import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { isReservedHost } from "../../../services/isReservedHost.ts";
import { hostTakenError } from "./hostTakenError.ts";

/**
 * The address of a new tenant: the `host` the operator entered, or the
 * slug completed with `baseDomain`. The operator address and the reserved hosts belong to no tenant.
 *
 * @param input - The slug of the new tenant and the address an operator entered.
 * @returns The address, or why no tenant may have it.
 */
export function newTenantHostOf(input: {
  readonly slug: string;
  readonly host?: string | undefined;
}): IResult<string, IRequestError> {
  const { baseDomain, operatorAddress, reservedHosts } = usePlatformConfig();
  const host = input.host ?? (baseDomain === undefined ? undefined : `${input.slug}.${baseDomain}`);
  if (host === undefined) {
    return err({
      code: "validation_failed",
      detail:
        "The tenant needs an address: send host, or configure platform.baseDomain to complete the slug.",
      source: { pointer: "/data/attributes/host" },
    });
  }
  // Cookies do not stop at a port: no tenant may share the host name of the operators.
  if (operatorAddress !== undefined && hostnameOf(host) === hostnameOf(operatorAddress)) {
    return err(hostTakenError(host));
  }
  if (isReservedHost({ reservedHosts, baseDomain, address: host })) return err(hostReserved(host));
  return ok(host);
}

/** The host name of an address, without its port. */
function hostnameOf(address: string): string {
  return address.split(":")[0] ?? address;
}

/** The `409` for an address the installation reserves for its own hosts. */
function hostReserved(host: string): IRequestError {
  return {
    code: "host_reserved",
    detail: `The address ${host} is reserved for the installation's own hosts (platform.reservedHosts).`,
    source: { pointer: "/data/attributes/host" },
  };
}
