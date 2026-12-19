import { toHttpError } from "@fundusstack/server";
import { peerCommonNameOf } from "@fundusstack/mtls";
import type { Middleware } from "nitro/h3";
import { GATEWAY_NAME } from "../constants/GATEWAY_NAME.ts";
import { readRequestContext } from "./readRequestContext.ts";
import { enforceClientRateLimit } from "./enforceClientRateLimit.ts";

/**
 * Route middleware: counts the request against the client address's rate
 * limit (`429` beyond it, see `enforceClientRateLimit`). Every API
 * operation uses it, after authentication (ADR G-0013 §2.4);
 * health, version and `/_openapi.json` do not. With `exemptsGateway` (the
 * token endpoint) a request that `service-gateway` makes itself, with its
 * client certificate and `X-Fundus-Admission: 1`, is not counted: the token
 * exchange for the client's credential, whose request is counted at its own
 * operation.
 */
export function rateLimit(input: { readonly shouldExemptGateway: boolean }): Middleware {
  return async (event, next) => {
    const isGateway =
      input.shouldExemptGateway &&
      event.req.headers.get("x-fundus-admission") === "1" &&
      peerCommonNameOf(event.req.runtime?.node?.req.socket) === GATEWAY_NAME;
    if (isGateway) return next();
    const context = readRequestContext(event);
    if (!context.isOk) return toHttpError(context.error);
    const counted = await enforceClientRateLimit(context.value);
    if (!counted.isOk) return toHttpError(counted.error);
    return next();
  };
}
