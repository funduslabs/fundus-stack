import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IAddressGuard, IRequestError } from "@fundusstack/server-sdk/http";
import { wayOutError } from "../errors/wayOutError.ts";
import type { ICallTargetArgs } from "../interfaces/ICallTargetArgs.ts";
import { agentOfTenant } from "./agentOfTenant.ts";
import { answerOfTarget } from "./answerOfTarget.ts";
import { openTarget } from "./openTarget.ts";
import { outboundHeadersOf } from "./outboundHeadersOf.ts";
import { useAddressAuthorities } from "../../../clients/useAddressAuthorities.ts";
import { useProxyConfig } from "../../../clients/useProxyConfig.ts";

/**
 * Makes one call of the way out: refuses a forbidden address, also one a
 * name resolves to when the connection is made, and an origin that is
 * blocked in this tenant (`outbound_address_blocked`), and passes the answer of the
 * target back. A redirect is an answer like any other and is not followed.
 * The certificate of the server is checked against the authority of a named
 * customer service, else the one registered for the origin of the URL in
 * this tenant, else the public ones.
 *
 * @param args - The call of a service for a tenant.
 * @returns The answer, or why there is none.
 */
export async function callTarget(args: ICallTargetArgs): Promise<IResult<Response, IRequestError>> {
  const { request, url } = args;
  const refused = refusalOf(args);
  if (refused !== undefined) return err(refused);
  const guard = await guardFor(args);
  if (!guard.isOk) return guard;
  const authority = await authorityOf(args);
  if (!authority.isOk) return err(wayOutError(authority.error));
  const trust = authority.value === undefined ? {} : { authority: authority.value };
  const method = request.method;
  const body = method === "GET" || method === "HEAD" ? null : request.body;
  const { durations } = useProxyConfig();
  const upstream = await openTarget({
    url,
    method,
    headers: outboundHeadersOf(request.headers, body !== null),
    body,
    lookup: guard.value.lookup,
    agent: args.shouldPresentCertificate
      ? await agentOfTenant({ tenantId: args.tenantId, url, ...trust })
      : undefined,
    ...trust,
    timeoutMs: durations.forwardTimeout,
    signal: request.signal,
  });
  if (!upstream.isOk) return upstream;
  return ok(
    answerOfTarget({ upstream: upstream.value, method, idleTimeoutMs: durations.forwardIdleTimeout }),
  );
}

/** The address guard of the call, once it allows the host of the URL; a name is checked again where it resolves. */
async function guardFor(args: ICallTargetArgs): Promise<IResult<IAddressGuard, IRequestError>> {
  const { hostname } = args.url;
  const guard = await args.guard.current(args.request.signal);
  if (!guard.isOk) return err(wayOutError(guard.error));
  if (guard.value.checkHostAllowed(hostname).isOk) return guard;
  return err(
    wayOutError({
      code: "outbound_address_forbidden",
      detail: `The address of ${hostname} must not be reached.`,
    }),
  );
}

/** Why a call that names a customer service is refused before it connects: a URL off the service's origin. */
function refusalOf(args: ICallTargetArgs): IRequestError | undefined {
  const { customerService, url } = args;
  if (customerService === undefined || new URL(customerService.url).origin === url.origin) return undefined;
  return wayOutError({
    code: "invalid_request",
    detail: "The URL is not on the origin of the customer service.",
  });
}

/**
 * The authority (PEM) the server's certificate is checked against, `undefined` for the public ones, or why the
 * origin must not be called: a block counts for a customer service too.
 */
async function authorityOf(args: ICallTargetArgs): Promise<IResult<string | undefined, IRequestError>> {
  const { customerService, tenantId, url } = args;
  const registered = await useAddressAuthorities().authorityOf({ tenantId, url });
  if (!registered.isOk || customerService === undefined) return registered;
  // The tenant registered this one for the service itself, so it takes precedence.
  return ok(customerService.certificateAuthority);
}
