import { attempt } from "@fundusstack/core";
import type { Agent } from "node:https";
import { useInternalTransport } from "../../../clients/useInternalTransport.ts";
import { useLogger } from "../../../clients/useLogger.ts";
import { useTenantTransport } from "../../../clients/useTenantTransport.ts";

/**
 * The agent that presents the tenant's client certificate to a server that
 * asks for one. Without one (no `gateway.tls`, or the platform signs none)
 * the call goes without a certificate, and a server that needs one refuses
 * it: leaving a certificate out never grants more.
 *
 * @param input - The application, the tenant and the URL.
 * @returns The agent, or `undefined`.
 */
export async function agentOfTenant(input: {
  readonly tenantId: string;
  readonly url: URL;
}): Promise<Agent | undefined> {
  const { tenantId } = input;
  if (input.url.protocol !== "https:" || !useInternalTransport().isMutual) return undefined;
  const agent = await attempt(() => useTenantTransport().agentFor({ tenantId }));
  if (agent.isOk) return agent.value;
  useLogger().warn("no client certificate of the tenant for the way out", {
    tenantId,
    error: agent.error,
  });
  return undefined;
}
