import { peerCommonNameOf } from "@fundusstack/server-sdk/mtls";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { H3Event } from "nitro/h3";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { GATEWAY_NAME } from "../constants/GATEWAY_NAME.ts";

/**
 * Why a request below `/_internal/` is not one of `service-gateway`: no
 * mutual TLS (`404`), a peer without the gateway's certificate of the
 * internal authority (common name `service-gateway`) or without
 * `X-Fundus-Admission: 1`, which the gateway removes from the requests of
 * clients (`403`), or another method than `POST` (`405`).
 *
 * @param event - The request event with its peer certificate.
 * @param subject - What the path gives the gateway, for the error text.
 * @returns The refusal, or `undefined` when the gateway may ask.
 */
export function gatewayPeerRefusalOf(event: H3Event, subject: string): IRequestError | undefined {
  if (usePlatformConfig().http.tls === undefined) {
    return { code: "not_found", detail: `${subject} need platform.http.tls.` };
  }
  const isGateway =
    peerCommonNameOf(event.req.runtime?.node?.req.socket) === GATEWAY_NAME &&
    event.req.headers.get("x-fundus-admission") === "1";
  if (!isGateway) {
    return { code: "forbidden", detail: `${subject} are only for service-gateway.` };
  }
  if (event.req.method !== "POST") {
    return {
      code: "method_not_allowed",
      detail: `${event.req.method} is not allowed here.`,
      headers: { allow: "POST" },
    };
  }
  return undefined;
}
