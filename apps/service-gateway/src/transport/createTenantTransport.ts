import { createHash } from "node:crypto";
import type { Agent } from "node:https";
import { FundusError, type ILogger } from "@fundusstack/platform-sdk/core";
import {
  createClientAgent,
  createRenewingCertificate,
  type IRenewingCertificate,
} from "@fundusstack/server-sdk/mtls";
import type { IAddressGuard, IProtectedAddressGuard } from "@fundusstack/server-sdk/http";
import type { IGatewayConfig } from "../config/interfaces/IGatewayConfig.ts";
import type { IInternalTransport } from "./interfaces/IInternalTransport.ts";
import type { IAgentForArgs } from "./interfaces/IAgentForArgs.ts";
import type { ITenantTransport } from "./interfaces/ITenantTransport.ts";
import type { ITenantTransportContext } from "./interfaces/ITenantTransportContext.ts";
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
 * cluster's and blocked networks are refused on the address dialled. Until
 * the guard is created, no server of a tenant is reached. A new guard, after the protected addresses changed,
 * retires the agents of the old one.
 *
 * @param input - The configuration, the internal transport to the platform, the logger for failed renewals and the address guard.
 * @returns The source of the agent for a tenant and server authority; it throws `502` while no guarded agent can be made.
 */
export function createTenantTransport(input: {
  readonly config: IGatewayConfig;
  readonly transport: IInternalTransport;
  readonly logger: ILogger;
  /** The address guard of the way out; absent without `gateway.wayOut`. */
  readonly guard?: IProtectedAddressGuard;
}): ITenantTransport {
  const context: ITenantTransportContext = {
    ...input,
    certificates: new Map(),
    pools: new Map(),
    retired: new Set(),
  };
  return { agentFor: (request) => agentFor(context, request) };
}

/** The pooled agent of the tenant and authority, or a new one when the certificate or the guard changed. */
async function agentFor(context: ITenantTransportContext, request: IAgentForArgs): Promise<Agent> {
  const { tenantId, authority } = request;
  const guard = await currentGuard(context, request.signal);
  const current = await certificateOf(context, tenantId).current();
  if (!current.isOk) throw new FundusError("bad_gateway", current.error.detail, { status: 502 });
  // Without a registered authority the server needs a certificate of a public one.
  const key = `${tenantId}|${authority === undefined ? "public" : createHash("sha256").update(authority).digest("hex")}`;
  const pooled = context.pools.get(key);
  destroyIdle(context.retired);
  if (pooled?.version === current.value.version && pooled.guard === guard) return pooled.agent;
  if (pooled !== undefined) context.retired.add(pooled.agent);
  const agent = createClientAgent({
    certificate: current.value,
    authorities: authority === undefined ? [] : [authority],
  });
  if (agent === undefined)
    throw new FundusError("internal", "No agent for the client certificate.", { status: 500 });
  // Guarded before its first connection, so no socket of it was opened unchecked.
  const guarded = guard.guardAgent(agent);
  context.pools.set(key, { version: current.value.version, guard, agent: guarded });
  return guarded;
}

/** The current address guard of the way out; `502` without mutual TLS, without the way out or while it is not ready. */
async function currentGuard(
  context: ITenantTransportContext,
  signal: AbortSignal | undefined,
): Promise<IAddressGuard> {
  if (!context.transport.isMutual) {
    throw new FundusError("bad_gateway", "Customer services need gateway.tls.", { status: 502 });
  }
  if (context.guard === undefined) {
    throw new FundusError("bad_gateway", "Customer services need gateway.wayOut.", { status: 502 });
  }
  const guard = await context.guard.current(signal);
  if (!guard.isOk) throw new FundusError("bad_gateway", guard.error.detail, { status: 502 });
  return guard.value;
}

/** The client certificate of the tenant, created at its first use. */
function certificateOf(context: ITenantTransportContext, tenantId: string): IRenewingCertificate {
  const known = context.certificates.get(tenantId);
  if (known !== undefined) return known;
  const created = createRenewingCertificate({
    commonName: `tenant ${tenantId}`,
    requestCertificate: (request) =>
      requestTenantCertificate({ config: context.config, transport: context.transport, tenantId, request }),
    onRenewalFailure: (error) =>
      context.logger.warn("client certificate of a tenant not renewed", { tenantId, code: error.code }),
  });
  context.certificates.set(tenantId, created);
  return created;
}

/** Destroys the retired agents that no request uses any more. */
function destroyIdle(retired: Set<Agent>): void {
  for (const agent of retired) {
    if (isBusy(agent)) continue;
    agent.destroy();
    retired.delete(agent);
  }
}

/** Whether a request still uses one of the agent's connections. */
function isBusy(agent: Agent): boolean {
  return Object.values(agent.sockets).some((sockets) => (sockets?.length ?? 0) > 0);
}
