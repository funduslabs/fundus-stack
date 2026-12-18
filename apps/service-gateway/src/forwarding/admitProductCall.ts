import { FundusError } from "@fundusstack/core";
import { exchangeCredential } from "../exchange/exchangeCredential.ts";
import { presentedCredentialsOf } from "../exchange/presentedCredentialsOf.ts";
import { forwardRequest } from "./forwardRequest.ts";
import type { IAdmission } from "./interfaces/IAdmission.ts";
import type { IAdmitProductCallArgs } from "./interfaces/IAdmitProductCallArgs.ts";
import { useGatewayConfig } from "../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../clients/useInternalTransport.ts";

/** Header that asks `service-platform` for the admission instead of the call itself. */
const ADMISSION_HEADER = "x-fundus-admission";

/**
 * Asks `service-platform` whether a call to a product or customer service
 * may go on. First the gateway gets the receiver's JWT for the client's
 * session cookie or opaque token by token exchange (`exchangeCredential`,
 * policy § 9.2 (6)): a receiver that is no service the caller may reach is
 * `404`, with the body of an unknown path, as a product that does not exist. Then it sends the request as it
 * came (method, host, path and query, but without the body, the cookie and
 * the client's `Authorization`) with that JWT and `X-Fundus-Admission: 1`.
 * The platform resolves the tenant, verifies the JWT, checks that the
 * product is enabled, applies the rate limits and names the receiver's
 * address. Anything but its `200` is the answer to the client; without a
 * JWT that is its `401`.
 */
export async function admitProductCall(input: IAdmitProductCallArgs): Promise<IAdmission> {
  const { fields } = input;
  let token: string | undefined;
  for (const credential of presentedCredentialsOf(fields.request, "product")) {
    const exchange = await exchangeCredential({ ...input, credential, receiver: input.receiver });
    if (exchange.kind === "failed") return { isGranted: false, answer: exchange.answer };
    if (exchange.kind === "unknownReceiver") {
      throw new FundusError("not_found", `No operation has the path ${fields.url.pathname}.`, {
        status: 404,
      });
    }
    if (exchange.kind === "token") {
      token = exchange.token;
      break;
    }
  }
  const answer = await forwardRequest({
    fields,
    durations: useGatewayConfig().durations,
    transport: useInternalTransport(),
    base: useGatewayConfig().platformUrl,
    path: `${input.rawPath}${fields.url.search}`,
    service: "service-platform",
    headers: {
      [ADMISSION_HEADER]: "1",
      ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
    },
    // A lookup of the client's would ride on the gateway's header; no credential of the client goes on.
    withhold: new Set(["x-fundus-lookup", "cookie", "authorization"]),
    isBodyless: true,
  });
  if (answer.status !== 200) return { isGranted: false, answer };
  const body = (await answer.json()) as {
    readonly base?: unknown;
    readonly path?: unknown;
    readonly tenantId?: unknown;
    readonly certificateAuthority?: unknown;
    readonly route?: unknown;
  };
  if (typeof body.base !== "string" || typeof body.path !== "string" || token === undefined) {
    throw new FundusError("bad_gateway", "service-platform sent no admission.", { status: 502 });
  }
  const isRoute = body.route === true;
  // A customer service names the authority of its server; a gateway route may leave it to the public ones.
  const tenant =
    typeof body.tenantId === "string" && (typeof body.certificateAuthority === "string" || isRoute)
      ? {
          tenant: {
            id: body.tenantId,
            ...(typeof body.certificateAuthority === "string"
              ? { authority: body.certificateAuthority }
              : {}),
          },
        }
      : {};
  return { isGranted: true, base: body.base, path: body.path, token, isRoute, ...tenant };
}
