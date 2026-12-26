import { attempt } from "@fundusstack/platform-sdk/core";
import type { Agent } from "node:https";
import { useInternalTransport } from "../../../clients/useInternalTransport.ts";
import { useLogger } from "../../../clients/useLogger.ts";
import { useTenantTransport } from "../../../clients/useTenantTransport.ts";

/**
 * The agent that presents the tenant's client certificate to a server that
 * asks for one. Without one (no `gateway.tls`, or the platform signs none)
 * the call goes without a certificate, and a server that needs one refuses
 * it: leaving a certificate out never grants more. With a registered
 * authority, of a customer service or of the address, the agent trusts it
 * alone for the server.
 *
 * @param input - The tenant, the URL and the authority of the server, if it is not a public one.
 * @returns The agent, or `undefined`.
 */
export async function agentOfTenant(input: {
  readonly tenantId: string;
  readonly url: URL;
  readonly authority?: string;
}): Promise<Agent | undefined> {
  const { tenantId, authority } = input;
  if (input.url.protocol !== "https:" || !useInternalTransport().isMutual) return undefined;
  const agent = await attempt(() =>
    useTenantTransport().agentFor({ tenantId, ...(authority === undefined ? {} : { authority }) }),
  );
  if (agent.isOk) return agent.value;
  useLogger().warn("no client certificate of the tenant for the way out", {
    tenantId,
    error: agent.error,
  });
  return undefined;
}
