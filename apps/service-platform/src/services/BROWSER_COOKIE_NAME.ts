/**
 * Name of the cookie that binds a browser before its first sign-in request
 * (ADR 0014 §6.3): the host page sets it, and the `Idempotency-Key` scope
 * of public operations includes it, so a retried answer goes back only to
 * the browser that sent the request.
 */
export const BROWSER_COOKIE_NAME = "fundus_browser";
