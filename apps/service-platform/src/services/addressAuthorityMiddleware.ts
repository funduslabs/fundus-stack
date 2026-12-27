import { attempt, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IRequestError, toHttpError } from "@fundusstack/server-sdk/http";
import type { H3Event, Middleware } from "nitro/h3";
import { addressAuthorityLookupRequestSchema } from "../schemas/addressAuthorityLookupRequestSchema.ts";
import { gatewayPeerRefusalOf } from "./gatewayPeerRefusalOf.ts";
import { lookupAddressAuthority } from "./lookupAddressAuthority.ts";
import { readOperationsContext } from "./readOperationsContext.ts";

/** Where the gateway asks which authority it trusts for an address. */
const ADDRESS_AUTHORITY_PATH = "/_internal/address-certificate-authorities";

/**
 * The certificate authorities of addresses for `service-gateway`: `POST
 * /_internal/address-certificate-authorities` with `{ tenantId, origin }` is
 * answered with `{ certificateAuthority }`, the PEM registered for exactly
 * this origin in this tenant (`lookupAddressAuthority`), or `null` without
 * one. Only the gateway is answered (`gatewayPeerRefusalOf`), so it exists
 * only with `platform.http.tls`. A Nitro middleware, not an operation of the
 * platform's API document.
 *
 * @param event - The request event of the gateway, with its peer certificate and body.
 * @param next - Hands every request for another path on to the routes.
 * @returns The authority, the error answer, or what `next` returns.
 */
export const addressAuthorityMiddleware: Middleware = async (event, next) => {
  if (event.url.pathname !== ADDRESS_AUTHORITY_PATH) return next();
  const answer = await answerGateway(event);
  return answer.isOk ? answer.value : toHttpError(answer.error);
};

/** The answer to the gateway's question for one tenant and origin. */
async function answerGateway(event: H3Event): Promise<IResult<Response, IRequestError>> {
  const context = readOperationsContext(event);
  if (!context.isOk) return context;
  const refusal = gatewayPeerRefusalOf(event, "Certificate authorities of addresses");
  if (refusal !== undefined) return err(refusal);
  const json = await attempt<unknown>(() => event.req.json());
  const body = addressAuthorityLookupRequestSchema.safeParse(json.isOk ? json.value : undefined);
  if (!body.success) {
    return err({ code: "invalid_request", detail: "The body must hold a tenant and an origin." });
  }
  const certificateAuthority = await lookupAddressAuthority(context.value, body.data);
  return ok(Response.json({ certificateAuthority: certificateAuthority ?? null }));
}
