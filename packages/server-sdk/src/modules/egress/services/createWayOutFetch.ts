import { attempt, err, type IError, type IResult } from "@fundusstack/platform-sdk/core";
import type { ICreateWayOutFetchArgs } from "../interfaces/ICreateWayOutFetchArgs.ts";
import type { IWayOutFetch } from "../interfaces/IWayOutFetch.ts";
import type { IWayOutRequestInit } from "../interfaces/IWayOutRequestInit.ts";
import type { IWayOutTransportInit } from "../interfaces/IWayOutTransportInit.ts";
import { readWayOutAnswer } from "./readWayOutAnswer.ts";
import { WAY_OUT_HEADERS } from "../constants/WAY_OUT_HEADERS.ts";

/**
 * The one function a service needs for the way out (policy § 9.5 (6)): it
 * calls a URL that a tenant entered through `service-proxy`, which refuses
 * blocked networks, presents the tenant's client certificate when the server
 * asks for one and writes the access log. The service never connects to the
 * URL itself, and no redirect is followed. Request and answer are streamed.
 *
 * ```ts
 * const send = createWayOutFetch({
 *   wayOutUrl: "https://proxy:3001",
 *   token: async () => (await credentials.forTenant(tenantId, { audience: "proxy" }).credential()).token,
 * });
 * const answer = await send("https://mcp.customer.example/mcp", { method: "POST", body });
 * ```
 *
 * @param args - The proxy's way out, the JWT of the service and the transport.
 * @returns The function. It fails with the code of the proxy's refusal
 *   (`outbound_address_forbidden`, `outbound_address_blocked`, `unauthenticated`, `bad_gateway`,
 *   `gateway_timeout`), `invalid_request` for a URL that is not `http:` or
 *   `https:`, `upstream_redirect_refused` with `redirect: "error"`, and
 *   `client_closed_request` when `signal` ends the call.
 */
export function createWayOutFetch(args: ICreateWayOutFetchArgs): IWayOutFetch {
  const send = args.fetch ?? ((url: string, init: IWayOutTransportInit) => fetch(url, init));
  return async (url, init = {}) => {
    const target = URL.parse(url);
    if (target === null || (target.protocol !== "http:" && target.protocol !== "https:")) {
      return err({
        code: "invalid_request",
        detail: "Only http: and https: URLs leave through the way out.",
      });
    }
    const sent = await attempt(async () =>
      send(args.wayOutUrl, transportInitOf(init, { target, token: await args.token() })),
    );
    if (!sent.isOk) return failureOf(sent.error, init.signal);
    return readWayOutAnswer(sent.value, init.redirect ?? "manual");
  };
}

/** The request to the proxy: the call as it is, with the target and the JWT in headers of their own. */
function transportInitOf(
  init: IWayOutRequestInit,
  input: { readonly target: URL; readonly token: string },
): IWayOutTransportInit {
  const headers = new Headers(init.headers);
  headers.set(WAY_OUT_HEADERS.url, input.target.href);
  if (init.shouldRefusePrivateNetworks === true) headers.set(WAY_OUT_HEADERS.privateNetworks, "refuse");
  if (init.customerService !== undefined) headers.set(WAY_OUT_HEADERS.customerService, init.customerService);
  headers.set("proxy-authorization", `Bearer ${input.token}`);
  return {
    method: init.method ?? "GET",
    headers: Object.fromEntries(headers),
    redirect: "manual",
    ...(init.body === undefined ? {} : { body: init.body }),
    ...(init.body instanceof ReadableStream ? { duplex: "half" as const } : {}),
    ...(init.signal === undefined ? {} : { signal: init.signal }),
  };
}

/** Why the proxy gave no answer: the call was cancelled, or it cannot be reached. */
function failureOf(cause: unknown, signal: AbortSignal | undefined): IResult<never, IError> {
  if (signal?.aborted === true) {
    return err({ code: "client_closed_request", detail: "The request was cancelled or timed out.", cause });
  }
  return err({ code: "bad_gateway", detail: "The way out cannot be reached.", cause });
}
