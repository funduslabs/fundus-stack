import { err, type IResult, ok } from "@fundusstack/core";
import { createWayOutFetch } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { signWayOutJwt } from "../../../services/signWayOutJwt.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import type { WayOutPostInput } from "../interfaces/WayOutPostInput.ts";
import { useInternalFetch } from "../../../clients/useInternalFetch.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Posts a delivery to a tenant's endpoint through the way out of the gateway
 * (policy § 9.5 (6)), over mutual TLS with `platform.http.tls`. A redirect is
 * not followed. The JWT for the gateway is signed before the call.
 *
 * @param context - The application.
 * @param input - The way out, the tenant and the request.
 * @returns The status of the endpoint's answer, or why there is none.
 */
export async function postThroughWayOut(
  context: ApplicationContext,
  input: WayOutPostInput,
): Promise<IResult<number, Error>> {
  const tenant = await findTenantById(context, { tenantId: input.tenantId });
  if (tenant === undefined) return err(new Error("The tenant does not exist."));
  const jwt = await signWayOutJwt(context, tenant);
  if (!jwt.isOk) return err(new Error(jwt.error.detail, { cause: jwt.error }));
  const send = createWayOutFetch({
    wayOutUrl: input.wayOutUrl,
    token: async () => jwt.value.token,
    fetch: useInternalFetch().fetch,
  });
  const answer = await send(input.url, {
    method: "POST",
    headers: input.headers,
    body: input.body,
    signal: AbortSignal.timeout(usePlatformConfig().durations.webhookTimeout),
  });
  if (!answer.isOk) return err(new Error(answer.error.detail, { cause: answer.error }));
  await answer.value.body?.cancel();
  return ok(answer.value.status);
}
