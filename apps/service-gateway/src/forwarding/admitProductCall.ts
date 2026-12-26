import { FundusError } from "@fundusstack/platform-sdk/core";
import { hashOfCredential } from "@fundusstack/server-sdk/http";
import { z } from "zod";
import { exchangeCredential } from "../exchange/exchangeCredential.ts";
import type { IExchange } from "../exchange/interfaces/IExchange.ts";
import { presentedCredentialsOf } from "../exchange/presentedCredentialsOf.ts";
import { forwardRequest } from "./forwardRequest.ts";
import type { IAdmission } from "./interfaces/IAdmission.ts";
import type { IAdmitProductCallArgs } from "./interfaces/IAdmitProductCallArgs.ts";
import { useGatewayConfig } from "../clients/useGatewayConfig.ts";
import { useInternalTransport } from "../clients/useInternalTransport.ts";

/** The parts of the platform's admission the gateway reads; the others are checked where they are used. */
const admissionAnswerSchema = z.looseObject({
  base: z.string(),
  path: z.string(),
  tenantId: z.unknown().optional(),
  certificateAuthority: z.unknown().optional(),
  route: z.unknown().optional(),
});

/** Header that asks `service-platform` for the admission instead of the call itself. */
const ADMISSION_HEADER = "x-fundus-admission";

/**
 * Asks `service-platform` whether a call to a product or customer service
 * may go on, or on the operator address to a service of the operators.
 * First the gateway gets the receiver's JWT for the client's
 * session cookie or opaque token, on the operator address for the
 * operator's session alone, by token exchange (`exchangeCredential`,
 * policy § 9.2 (6)): a receiver that is no service the caller may reach is
 * `404`, with the body of an unknown path, as a product that does not exist. Then it sends the request as it
 * came (method, host, path and query, but without the body, the cookie and
 * the client's `Authorization`) with that JWT and `X-Fundus-Admission: 1`.
 * The platform resolves the tenant, verifies the JWT, checks that the
 * product is enabled, applies the rate limits and names the receiver's
 * address. Anything but its `200` is the answer to the client; without a
 * JWT that is its `401`.
 *
 * @param input - The request, its raw path and the receiver the JWT is exchanged for.
 * @returns The granted admission with the receiver's address and JWT, or the platform's refusal; throws `404` or `502`.
 */
export async function admitProductCall(input: IAdmitProductCallArgs): Promise<IAdmission> {
  const first = await firstExchange(input);
  const exchange = first?.exchange;
  if (exchange?.kind === "failed") return { isGranted: false, answer: exchange.answer };
  const token = exchange?.kind === "token" ? exchange.token : undefined;
  const answer = await askAdmission(input, token);
  if (answer.status !== 200) return { isGranted: false, answer };
  return admissionOf(await answer.json(), { token, credentialHash: first?.credentialHash });
}

/**
 * The exchange of the first presented credential that the platform takes
 * or fails on, with the hash of that credential; `undefined` when it refuses
 * every one. A receiver that is no service the caller may reach is `404`.
 */
async function firstExchange(
  input: IAdmitProductCallArgs,
): Promise<{ readonly exchange: IExchange; readonly credentialHash: string } | undefined> {
  const { fields } = input;
  const receiver = input.isOperatorAddress ? "operatorService" : "product";
  for (const credential of presentedCredentialsOf(fields.request, receiver)) {
    const exchange = await exchangeCredential({ ...input, credential, receiver: input.receiver });
    if (exchange.kind === "unknownReceiver") {
      throw new FundusError("not_found", `No operation has the path ${fields.url.pathname}.`, {
        status: 404,
      });
    }
    if (exchange.kind !== "refused") return { exchange, credentialHash: hashOfCredential(credential.value) };
  }
  return undefined;
}

/** Asks `service-platform` whether the call may go on, with the receiver's JWT when there is one. */
function askAdmission(input: IAdmitProductCallArgs, token: string | undefined): Promise<Response> {
  const { fields } = input;
  return forwardRequest({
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
}

/** The granted admission of the platform's `200`; `502` when it names no address or the call has no JWT. */
function admissionOf(
  body: unknown,
  exchanged: { readonly token: string | undefined; readonly credentialHash: string | undefined },
): IAdmission {
  const { token, credentialHash } = exchanged;
  const parsed = admissionAnswerSchema.safeParse(body);
  if (!parsed.success || token === undefined || credentialHash === undefined) {
    throw new FundusError("bad_gateway", "service-platform sent no admission.", { status: 502 });
  }
  const { base, path, tenantId, certificateAuthority } = parsed.data;
  const isRoute = parsed.data.route === true;
  const hasAuthority = typeof certificateAuthority === "string";
  // A customer service names the authority of its server; a gateway route may leave it to the public ones.
  const tenant =
    typeof tenantId === "string" && (hasAuthority || isRoute)
      ? { tenant: { id: tenantId, ...(hasAuthority ? { authority: certificateAuthority } : {}) } }
      : {};
  return { isGranted: true, base, path, token, credentialHash, isRoute, ...tenant };
}
