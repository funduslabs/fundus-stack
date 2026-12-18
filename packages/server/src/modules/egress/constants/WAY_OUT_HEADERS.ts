/**
 * The headers of the way out of `service-gateway`: `url` names the URL a
 * service calls, `error` marks an answer of the gateway itself with its
 * error code. The gateway removes both from what it passes on.
 */
export const WAY_OUT_HEADERS = { url: "x-fundus-url", error: "x-fundus-way-out-error" } as const;
