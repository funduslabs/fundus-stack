import { FundusError } from "@fundusstack/platform-sdk/core";
import { forwardRequest } from "./forwardRequest.ts";
import type { IForwardThroughRouteArgs } from "./interfaces/IForwardThroughRouteArgs.ts";
import { useGatewayConfig } from "../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../clients/useInternalTransport.ts";
import { useTenantTransport } from "../clients/useTenantTransport.ts";

/** Headers of the client that never reach a target outside the installation. */
const WITHHELD_HEADERS: readonly string[] = [
  "cookie",
  "authorization",
  "host",
  "x-fundus-admission",
  "x-fundus-lookup",
] as const;

/**
 * Forwards a call through a gateway route (`/api/<slug>/v1/proxy/<target>/…`)
 * to its target outside the installation (note "Connector request flow",
 * Route through the API gateway). The connection carries the client
 * certificate of the tenant and is opened only to an address the address
 * guard of the way out allows, checked on the address dialled after the
 * name is resolved (policy § 9.5 (6)); the target's server certificate is
 * checked against the authority of the route, or the public ones without
 * one. The request carries the JWT for `<slug>/<target>` as bearer token
 * (policy § 9.6 (2), (3)) and no cookie, no other `Authorization` and none of
 * the gateway's own headers; request and answer are streamed. No redirect is
 * followed: it is the answer.
 *
 * What the gateway answers itself because the target cannot be reached, or
 * its address is refused, is `502` with `X-Fundus-<Slug>-Error:
 * <slug>_unreachable`, named after the service of the route, so that a client
 * tells it from a `502` of the target. Every answer of the target, an error
 * included, goes back unchanged, but for `Set-Cookie`: a target never sets a
 * cookie on the tenant's origin.
 *
 * @param input - The request, the slug of the service of the route and the platform's admission with the tenant and target.
 * @returns The answer of the target, or the gateway's `502` when it cannot be reached.
 */
export async function forwardThroughRoute(input: IForwardThroughRouteArgs): Promise<Response> {
  const { fields, admission } = input;
  let answer: Response;
  try {
    const agent = await useTenantTransport().agentFor({
      tenantId: admission.tenant.id,
      ...(admission.tenant.authority === undefined ? {} : { authority: admission.tenant.authority }),
      signal: fields.request.signal,
    });
    answer = await forwardRequest({
      agent,
      fields,
      durations: useGatewayConfig().durations,
      transport: useInternalTransport(),
      base: admission.base,
      path: admission.path,
      service: `The target of ${input.service}`,
      headers: { authorization: `Bearer ${admission.token}` },
      withhold: new Set(WITHHELD_HEADERS),
    });
  } catch (error) {
    if (!(error instanceof FundusError) || error.status !== 502) throw error;
    throw new FundusError(error.code, error.message, {
      status: 502,
      cause: error.cause ?? error,
      details: { ...error.details, headers: unreachableHeadersOf(input.service) },
    });
  }
  const headers = new Headers(answer.headers);
  headers.delete("set-cookie");
  return new Response(answer.body, { status: answer.status, statusText: answer.statusText, headers });
}

/** `X-Fundus-<Slug>-Error: <slug>_unreachable`; for `connector` `X-Fundus-Connector-Error: connector_unreachable`. */
function unreachableHeadersOf(service: string): Record<string, string> {
  return { [`x-fundus-${service}-error`]: `${service.replaceAll("-", "_")}_unreachable` };
}
