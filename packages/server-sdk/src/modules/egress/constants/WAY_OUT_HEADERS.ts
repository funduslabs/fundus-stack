/**
 * The headers of the way out of `service-gateway`: `url` names the URL a
 * service calls, `privateNetworks` with `refuse` has the gateway refuse all
 * private networks for this call, `customerService` names the slug of a
 * customer service of the caller's tenant whose registered certificate
 * authority the gateway then trusts for the server, and `error` marks an
 * answer of the gateway itself with its error code. The gateway passes none
 * of them on.
 */
export const WAY_OUT_HEADERS = {
  url: "x-fundus-url",
  privateNetworks: "x-fundus-private-networks",
  customerService: "x-fundus-customer-service",
  error: "x-fundus-way-out-error",
} as const;
