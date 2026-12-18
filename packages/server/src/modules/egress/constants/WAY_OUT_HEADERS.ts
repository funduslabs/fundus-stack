/**
 * The headers of the way out of `service-gateway`: `url` names the URL a
 * service calls, `privateNetworks` with `refuse` has the gateway refuse all
 * private networks for this call, and `error` marks an answer of the
 * gateway itself with its error code. The gateway passes none of them on.
 */
export const WAY_OUT_HEADERS = {
  url: "x-fundus-url",
  privateNetworks: "x-fundus-private-networks",
  error: "x-fundus-way-out-error",
} as const;
