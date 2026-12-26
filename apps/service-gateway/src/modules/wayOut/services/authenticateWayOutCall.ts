import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readBearerToken, type IRequestError, WAY_OUT_HEADERS } from "@fundusstack/server-sdk/http";
import type { IWayOutCaller } from "../interfaces/IWayOutCaller.ts";
import { wayOutCallerSchema } from "../schemas/wayOutCallerSchema.ts";
import { wayOutError } from "../errors/wayOutError.ts";
import { useGatewayConfig } from "../../../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../../../clients/useInternalTransport.ts";

/**
 * Who calls the way out: only a service of the installation, with a JWT for
 * the gateway in `Proxy-Authorization`, because `Authorization` belongs to
 * the target. `service-platform`, which issued it, verifies it (signature,
 * issuer of its tenant, `aud` `gateway`, expiry and that a service holds it).
 * A call that names a customer service (`x-fundus-customer-service`) also
 * gets its registered address and authority, from the caller's tenant only.
 *
 * @param input - The application and the request.
 * @returns The tenant of the call, `unauthenticated`, `not_found` for a
 *   customer service the tenant does not have, or `bad_gateway` when the
 *   platform does not answer.
 */
export async function authenticateWayOutCall(input: {
  readonly request: Request;
}): Promise<IResult<IWayOutCaller, IRequestError>> {
  const refused = wayOutError({ code: "unauthenticated", detail: "A JWT of a service is required." });
  const token = readBearerToken(input.request, "proxy-authorization");
  if (token === undefined) return err(refused);
  const customerService = input.request.headers.get(WAY_OUT_HEADERS.customerService);
  const asked = await attempt(async () => {
    const answer = await useInternalTransport().fetch(new URL("/", useGatewayConfig().platformUrl), {
      // The headers the gateway removes from every request of a client.
      headers: {
        "x-fundus-lookup": "way-out",
        "x-fundus-admission": "1",
        authorization: `Bearer ${token}`,
        ...(customerService === null ? {} : { [WAY_OUT_HEADERS.customerService]: customerService }),
      },
      signal: AbortSignal.timeout(useGatewayConfig().durations.forwardTimeout),
      redirect: "manual",
    });
    const body: unknown = answer.status === 200 ? await answer.json() : await answer.body?.cancel();
    return { status: answer.status, caller: wayOutCallerSchema.safeParse(body) };
  });
  if (asked.isOk && asked.value.status === 401) return err(refused);
  if (asked.isOk && asked.value.status === 404 && customerService !== null) {
    return err(
      wayOutError({ code: "not_found", detail: "The tenant has no customer service of this slug." }),
    );
  }
  if (asked.isOk && asked.value.caller.success) return ok(asked.value.caller.data);
  return err(
    wayOutError({
      code: "bad_gateway",
      detail: "service-platform cannot authenticate the call.",
      cause: asked.isOk ? asked.value.status : asked.error,
    }),
  );
}
