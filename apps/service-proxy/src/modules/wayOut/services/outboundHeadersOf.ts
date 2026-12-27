import { WAY_OUT_HEADERS } from "@fundusstack/server-sdk/http";

/**
 * Request headers that never leave the installation: those of one
 * connection, those of the way out itself (the JWT of the service first) and
 * the trace context, which would tell the target about the
 * installation (policy § 10.7).
 */
function heldBack(): readonly string[] {
  return [
    "connection",
    "keep-alive",
    "proxy-authorization",
    "proxy-connection",
    "te",
    "trailer",
    "transfer-encoding",
    "upgrade",
    "expect",
    "host",
    "traceparent",
    "tracestate",
    WAY_OUT_HEADERS.url,
    WAY_OUT_HEADERS.privateNetworks,
    WAY_OUT_HEADERS.customerService,
  ];
}

/**
 * The headers of the call to the target: those of the service unchanged,
 * its credentials included, without the ones that are not for the target.
 * The connection is not kept: every call is checked when it connects.
 *
 * @param headers - The headers of the service's request.
 * @param hasBody - Whether the request has a body.
 * @returns The headers.
 */
export function outboundHeadersOf(headers: Headers, hasBody: boolean): Record<string, string> {
  const named = (headers.get("connection") ?? "").toLowerCase().split(",");
  const perConnection = new Set(named.map((name) => name.trim()));
  const passed = [...headers].filter(([name]) => !heldBack().includes(name) && !perConnection.has(name));
  const outbound: Record<string, string> = { ...Object.fromEntries(passed), connection: "close" };
  if (!hasBody && outbound["content-length"] !== "0") delete outbound["content-length"];
  if (hasBody && outbound["content-length"] === undefined) outbound["transfer-encoding"] = "chunked";
  return outbound;
}
