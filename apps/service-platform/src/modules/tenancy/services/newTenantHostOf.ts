import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { hostnameOf } from "../../../services/hostnameOf.ts";
import { isLabelOfDomain } from "../../../services/isLabelOfDomain.ts";
import { isReservedHost } from "../../../services/isReservedHost.ts";
import { isWithinDomain } from "../../../services/isWithinDomain.ts";
import { hostTakenError } from "./hostTakenError.ts";

/**
 * The address of a new tenant: the `host` the operator entered, or the
 * slug completed with the base domain. The operator address, the reserved hosts
 * and the service addresses belong to no tenant.
 * With `demos.baseDomain` a demo is always directly below that domain
 * (`422` otherwise) and no other tenant is at or below it (`409`
 * `host_reserved`); without it demos are addressed like every tenant.
 *
 * @param input - The slug of the new tenant, the address an operator entered and whether it is a demo.
 * @returns The address, or why no tenant may have it.
 */
export function newTenantHostOf(input: {
  readonly slug: string;
  readonly host?: string | undefined;
  readonly isDemo?: boolean | undefined;
}): IResult<string, IRequestError> {
  const { baseDomain, demos, operatorAddress, reservedHosts, serviceAddresses } = usePlatformConfig();
  const { slug, isDemo = false } = input;
  const host = input.host ?? hostBelow(slug, isDemo ? (demos.baseDomain ?? baseDomain) : baseDomain);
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
  const baseDomains = [baseDomain, demos.baseDomain];
  if (isReservedHost({ reservedHosts, serviceAddresses, baseDomains, address: host })) {
    return err(hostReserved(host));
  }
  return demos.baseDomain === undefined
    ? ok(host)
    : assertDomainOfKind({ host, isDemo, demoDomain: demos.baseDomain });
}

/** The slug completed with the base domain, when there is one. */
function hostBelow(slug: string, domain: string | undefined): string | undefined {
  return domain === undefined ? undefined : `${slug}.${domain}`;
}

/** Keeps demos and all other tenants on domains of their own: the address, or why this kind of tenant may not have it. */
function assertDomainOfKind(input: {
  readonly host: string;
  readonly isDemo: boolean;
  readonly demoDomain: string;
}): IResult<string, IRequestError> {
  const { host, isDemo, demoDomain } = input;
  if (isDemo) return isLabelOfDomain(host, demoDomain) ? ok(host) : err(notADemoHost(host, demoDomain));
  return isWithinDomain(host, demoDomain) ? err(hostOfDemos(host, demoDomain)) : ok(host);
}

/** The `422` for the address of a demo that is not directly below the domain of the demos. */
function notADemoHost(host: string, demoDomain: string): IRequestError {
  return {
    code: "validation_failed",
    detail: `The address of a demo is <slug>.${demoDomain} (platform.demos.baseDomain), not ${host}.`,
    source: { pointer: "/data/attributes/host" },
  };
}

/** The `409` for a tenant that is no demo at or below the domain of the demos. */
function hostOfDemos(host: string, demoDomain: string): IRequestError {
  return {
    code: "host_reserved",
    detail: `The address ${host} is reserved: only demos are below ${demoDomain} (platform.demos.baseDomain).`,
    source: { pointer: "/data/attributes/host" },
  };
}

/** The `409` for an address the installation reserves for its own hosts. */
function hostReserved(host: string): IRequestError {
  return {
    code: "host_reserved",
    detail: `The address ${host} is reserved for the installation's own hosts (platform.reservedHosts, platform.serviceAddresses).`,
    source: { pointer: "/data/attributes/host" },
  };
}
