import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { wayOutError } from "../errors/wayOutError.ts";
import type { ICallTargetArgs } from "../interfaces/ICallTargetArgs.ts";
import { agentOfTenant } from "./agentOfTenant.ts";
import { answerOfTarget } from "./answerOfTarget.ts";
import { openTarget } from "./openTarget.ts";
import { outboundHeadersOf } from "./outboundHeadersOf.ts";
import { useGatewayConfig } from "../../../clients/useGatewayConfig.ts";

/**
 * Makes one call of the way out: refuses a forbidden address, also one a
 * name resolves to when the connection is made, and passes the answer of the
 * target back. A redirect is an answer like any other and is not followed.
 *
 * @param args - The call of a service for a tenant.
 * @returns The answer, or why there is none.
 */
export async function callTarget(args: ICallTargetArgs): Promise<IResult<Response, IRequestError>> {
  const { request, url } = args;
  const { durations } = useGatewayConfig();
  const guard = await args.guard.current(request.signal);
  if (!guard.isOk) return err(wayOutError(guard.error));
  if (!guard.value.checkHostAllowed(url.hostname).isOk) {
    return err(
      wayOutError({
        code: "outbound_address_forbidden",
        detail: `The address of ${url.hostname} must not be reached.`,
      }),
    );
  }
  const method = request.method;
  const body = method === "GET" || method === "HEAD" ? null : request.body;
  const upstream = await openTarget({
    url,
    method,
    headers: outboundHeadersOf(request.headers, body !== null),
    body,
    lookup: guard.value.lookup,
    agent: args.shouldPresentCertificate ? await agentOfTenant({ tenantId: args.tenantId, url }) : undefined,
    timeoutMs: durations.forwardTimeout,
    signal: request.signal,
  });
  if (!upstream.isOk) return upstream;
  return ok(
    answerOfTarget({ upstream: upstream.value, method, idleTimeoutMs: durations.forwardIdleTimeout }),
  );
}
