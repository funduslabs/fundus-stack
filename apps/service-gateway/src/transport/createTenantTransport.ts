import { createHash } from "node:crypto";
import type { Agent } from "node:https";
import { FundusError, type ILogger } from "@fundusstack/core";
import { createClientAgent, createRenewingCertificate, type IRenewingCertificate } from "@fundusstack/mtls";
import type { AddressGuard, ProtectedAddressGuard } from "@fundusstack/server";
import type { GatewayConfig } from "../config/interfaces/GatewayConfig.ts";
import type { InternalTransport } from "./interfaces/InternalTransport.ts";
import type { TenantTransport } from "./interfaces/TenantTransport.ts";
import { requestTenantCertificate } from "./requestTenantCertificate.ts";

/**
 * The client certificates of the tenants and their connections. Every
 * replica creates its own key per tenant, at the first call to a server of
 * that tenant, and has `service-platform` sign it with the tenant's
 * authority; the key never leaves the gateway's memory. The certificate is
 * renewed after two thirds of its life while the old one is still used.
 * Connections are pooled per tenant, server authority and certificate, so
 * a connection opened with one tenant's certificate never carries a
 * request of another, and requests that run on an older certificate finish
 * before its agent closes. It needs `gateway.tls`: the platform signs only
 * for the gateway's certificate of the internal authority.
 *
 * Every agent is guarded by the address guard of the way out, which a
 * tenant's server, wherever its address was entered, must pass like every
 * other URL a tenant entered (policy § 9.5 (6)): loopback, metadata, the
 * cluster's and blocked networks are refused on the address dialled. Without
 * `gateway.wayOut` the gateway knows no cluster networks and reaches no
 * server of a tenant. A new guard, after the protected addresses changed,
 * retires the agents of the old one.
 */
export function createTenantTransport(input: {
  readonly config: GatewayConfig;
  readonly transport: InternalTransport;
  readonly logger: ILogger;
  /** The address guard of the way out; absent without `gateway.wayOut`. */
  readonly guard?: ProtectedAddressGuard;
}): TenantTransport {
  const certificates = new Map<string, IRenewingCertificate>();
  const pools = new Map<
    string,
    { readonly version: number; readonly guard: AddressGuard; readonly agent: Agent }
  >();
  const retired = new Set<Agent>();
  const certificateOf = (tenantId: string): IRenewingCertificate => {
    const known = certificates.get(tenantId);
    if (known !== undefined) return known;
    const created = createRenewingCertificate({
      commonName: `tenant ${tenantId}`,
      requestCertificate: (request) => requestTenantCertificate({ ...input, tenantId, request }),
      onRenewalFailure: (error) =>
        input.logger.warn("client certificate of a tenant not renewed", { tenantId, code: error.code }),
    });
    certificates.set(tenantId, created);
    return created;
  };
  return {
    agentFor: async ({ tenantId, authority, signal }) => {
      if (!input.transport.isMutual) {
        throw new FundusError("bad_gateway", "Customer services need gateway.tls.", { status: 502 });
      }
      if (input.guard === undefined) {
        throw new FundusError("bad_gateway", "Customer services need gateway.wayOut.", { status: 502 });
      }
      const guard = await input.guard.current(signal);
      if (!guard.isOk) throw new FundusError("bad_gateway", guard.error.detail, { status: 502 });
      const current = await certificateOf(tenantId).current();
      if (!current.isOk) throw new FundusError("bad_gateway", current.error.detail, { status: 502 });
      // The way out has no authority of a registration: its servers need one of the public ones.
      const key = `${tenantId}|${authority === undefined ? "way-out" : createHash("sha256").update(authority).digest("hex")}`;
      const pooled = pools.get(key);
      for (const agent of retired) {
        if (isBusy(agent)) continue;
        agent.destroy();
        retired.delete(agent);
      }
      if (pooled?.version === current.value.version && pooled.guard === guard.value) return pooled.agent;
      if (pooled !== undefined) retired.add(pooled.agent);
      const agent = createClientAgent({
        certificate: current.value,
        authorities: authority === undefined ? [] : [authority],
      });
      if (agent === undefined)
        throw new FundusError("internal", "No agent for the client certificate.", { status: 500 });
      // Guarded before its first connection, so no socket of it was opened unchecked.
      const guarded = guard.value.guardAgent(agent);
      pools.set(key, { version: current.value.version, guard: guard.value, agent: guarded });
      return guarded;
    },
  };
}

/** Whether a request still uses one of the agent's connections. */
function isBusy(agent: Agent): boolean {
  return Object.values(agent.sockets).some((sockets) => (sockets?.length ?? 0) > 0);
}
