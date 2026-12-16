import { createHash } from "node:crypto";
import type { Agent } from "node:https";
import { FundusError, type Logger } from "@fundusstack/core";
import { createClientAgent, createRenewingCertificate, type IRenewingCertificate } from "@fundusstack/mtls";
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
 */
export function createTenantTransport(input: {
  readonly config: GatewayConfig;
  readonly transport: InternalTransport;
  readonly logger: Logger;
}): TenantTransport {
  const certificates = new Map<string, IRenewingCertificate>();
  const pools = new Map<string, { readonly version: number; readonly agent: Agent }>();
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
    agentFor: async ({ tenantId, authority }) => {
      if (!input.transport.isMutual) {
        throw new FundusError("bad_gateway", "Customer services need gateway.tls.", { status: 502 });
      }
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
      if (pooled?.version === current.value.version) return pooled.agent;
      if (pooled !== undefined) retired.add(pooled.agent);
      const agent = createClientAgent({
        certificate: current.value,
        authorities: authority === undefined ? [] : [authority],
      });
      if (agent === undefined)
        throw new FundusError("internal", "No agent for the client certificate.", { status: 500 });
      pools.set(key, { version: current.value.version, agent });
      return agent;
    },
  };
}

/** Whether a request still uses one of the agent's connections. */
function isBusy(agent: Agent): boolean {
  return Object.values(agent.sockets).some((sockets) => (sockets?.length ?? 0) > 0);
}
