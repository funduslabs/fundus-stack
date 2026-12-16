import { attempt } from "@fundusstack/core";
import type { Agent } from "node:https";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";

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
  readonly application: ApplicationContext;
  readonly tenantId: string;
  readonly url: URL;
}): Promise<Agent | undefined> {
  const { application, tenantId } = input;
  if (input.url.protocol !== "https:" || !application.transport.isMutual) return undefined;
  const agent = await attempt(() => application.tenantTransport.agentFor({ tenantId }));
  if (agent.isOk) return agent.value;
  application.logger.warn("no client certificate of the tenant for the way out", {
    tenantId,
    error: agent.error,
  });
  return undefined;
}
