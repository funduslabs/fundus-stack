import type { IncomingMessage } from "node:http";
import type { Agent } from "node:https";
import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { formatTraceparent, type IRequestError } from "@fundusstack/server-sdk/http";
import { sendRequest } from "../../../forwarding/sendRequest.ts";
import type { IFetchModuleFileArgs } from "../interfaces/IFetchModuleFileArgs.ts";
import { useAddressAuthorities } from "../../../clients/useAddressAuthorities.ts";
import { useProxyConfig } from "../../../clients/useProxyConfig.ts";
import { useInternalTransport } from "../../../clients/useInternalTransport.ts";
import { useTenantTransport } from "../../../clients/useTenantTransport.ts";

/** Request headers of the browser passed on for a file that is revalidated: conditional requests only. */
const CONDITIONAL_HEADERS = ["if-none-match", "if-modified-since"] as const;

/**
 * Asks the module's server for a file: a module of the installation over the
 * installation's transport (mutual TLS with `proxy.tls`), a customer module
 * with the client certificate of the tenant, at an address the address guard
 * allows, trusting the authority registered for the module's origin in this
 * tenant, or a public one without it. Nothing of the browser goes along but
 * a conditional request for a file that is revalidated: no cookie, no
 * credential, no query and no address of the client. A redirect is not
 * followed.
 *
 * @param args - The module, the file, the tenant and the request.
 * @returns The answer as soon as its status and headers are there, or
 *   `bad_gateway`, `outbound_address_blocked`, `gateway_timeout` or `client_closed_request`.
 */
export async function fetchModuleFile(
  args: IFetchModuleFileArgs,
): Promise<IResult<IncomingMessage, IRequestError>> {
  const { fields, module } = args;
  const agent = await agentOf(args);
  if (!agent.isOk) return agent;
  const headers: Record<string, string> = {
    traceparent: formatTraceparent(fields.trace),
  };
  for (const name of args.isHashed ? [] : CONDITIONAL_HEADERS) {
    const value = fields.request.headers.get(name);
    if (value !== null) headers[name] = value;
  }
  const stalled = new AbortController();
  const timer = setTimeout(() => stalled.abort(), useProxyConfig().durations.forwardTimeout);
  const upstream = await attempt(() =>
    sendRequest({
      transport: useInternalTransport(),
      ...(agent.value === undefined ? {} : { agent: agent.value }),
      base: new URL(module.url),
      path: `/${args.path}`,
      method: args.method,
      headers,
      body: null,
      signal: AbortSignal.any([stalled.signal, fields.request.signal]),
    }),
  );
  clearTimeout(timer);
  if (upstream.isOk) return ok(upstream.value);
  if (fields.request.signal.aborted) {
    return err({ code: "client_closed_request", detail: "The client closed the request." });
  }
  const isStalled = stalled.signal.aborted;
  return err({
    code: isStalled ? "gateway_timeout" : "bad_gateway",
    detail: `${module.slug} ${isStalled ? "did not answer in time" : "cannot be reached"}.`,
    cause: upstream.error,
  });
}

/**
 * The agent of a customer module's server: the tenant's client certificate
 * and the authority registered for its origin, behind the address guard.
 */
async function agentOf(args: IFetchModuleFileArgs): Promise<IResult<Agent | undefined, IRequestError>> {
  if (args.module.source === "installation") return ok(undefined);
  const { tenantId } = args;
  const detail = `${args.module.slug} cannot be reached.`;
  const authority = await useAddressAuthorities().authorityOf({ tenantId, url: new URL(args.module.url) });
  if (!authority.isOk) return err({ code: authority.error.code, detail, cause: authority.error });
  const agent = await attempt(() =>
    useTenantTransport().agentFor({
      tenantId,
      ...(authority.value === undefined ? {} : { authority: authority.value }),
      signal: args.fields.request.signal,
    }),
  );
  if (agent.isOk) return ok(agent.value);
  return err({ code: "bad_gateway", detail, cause: agent.error });
}
