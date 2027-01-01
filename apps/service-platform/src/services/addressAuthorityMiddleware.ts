import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IRequestError, toHttpError } from "@fundusstack/server-sdk/http";
import type { H3Event, Middleware } from "nitro/h3";
import { addressAuthorityLookupRequestSchema } from "../schemas/addressAuthorityLookupRequestSchema.ts";
import { proxyPeerRefusalOf } from "./proxyPeerRefusalOf.ts";
import { lookupAddressTrust } from "./lookupAddressTrust.ts";
import { readOperationsContext } from "./readOperationsContext.ts";

/** Where the proxy asks which authority it trusts for an address. */
const ADDRESS_AUTHORITY_PATH = "/_internal/address-certificate-authorities";

/**
 * The certificate authorities of addresses for `service-proxy`: `POST
 * /_internal/address-certificate-authorities` with `{ tenantId, origin }` is
 * answered with `{ isBlocked: false, certificateAuthority }`, the PEM
 * registered for exactly this origin in this tenant (`lookupAddressTrust`)
 * or `null` without one, or with `{ isBlocked: true }`. A blocked origin
 * names no `certificateAuthority`, so that a proxy of a version that knows
 * no blocks finds no answer and makes no call either. Only the proxy is answered (`proxyPeerRefusalOf`), so it exists
 * only with `platform.http.tls`. A Nitro middleware, not an operation of the
 * platform's API document.
 *
 * @param event - The request event of the proxy, with its peer certificate and body.
 * @param next - Hands every request for another path on to the routes.
 * @returns The authority, the error answer, or what `next` returns.
 */
export const addressAuthorityMiddleware: Middleware = async (event, next) => {
  if (event.url.pathname !== ADDRESS_AUTHORITY_PATH) return next();
  const answer = await answerProxy(event);
  return answer.isOk ? answer.value : toHttpError(answer.error);
};

/** The answer to the proxy's question for one tenant and origin. */
async function answerProxy(event: H3Event): Promise<IResult<Response, IRequestError>> {
  const context = readOperationsContext(event);
  if (!context.isOk) return context;
  const refusal = proxyPeerRefusalOf(event, "Certificate authorities of addresses");
  if (refusal !== undefined) return err(refusal);
  const json = await attempt<unknown>(() => event.req.json());
  const body = addressAuthorityLookupRequestSchema.safeParse(json.isOk ? json.value : undefined);
  if (!body.success) {
    return err({ code: "invalid_request", detail: "The body must hold a tenant and an origin." });
  }
  return ok(Response.json(await lookupAddressTrust(context.value, body.data)));
}
