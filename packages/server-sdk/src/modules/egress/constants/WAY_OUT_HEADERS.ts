/**
 * The headers of the way out of `service-proxy`: `url` names the URL a
 * service calls, `privateNetworks` with `refuse` has the proxy refuse all
 * private networks for this call, `customerService` names the slug of a
 * customer service of the caller's tenant whose registered certificate
 * authority the proxy then trusts for the server, and `error` marks an
 * answer of the proxy itself with its error code. The proxy passes none
 * of them on.
 */
export const WAY_OUT_HEADERS = {
  url: "x-fundus-url",
  privateNetworks: "x-fundus-private-networks",
  customerService: "x-fundus-customer-service",
  error: "x-fundus-way-out-error",
} as const;
